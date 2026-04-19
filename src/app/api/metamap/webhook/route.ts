import { prisma } from "@/lib/prisma";
import { getMetaMapToken } from "@/lib/metamap";
import crypto from "crypto";

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function POST(request: Request) {
  const rawBody = await request.text();

  const secret = process.env.METAMAP_WEBHOOK_SECRET;
  if (secret) {
    const signature =
      request.headers.get("x-signature") ||
      request.headers.get("x-webhook-signature");
    if (!signature) {
      return Response.json({ error: "Missing signature" }, { status: 403 });
    }
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");
    if (!timingSafeEqualStr(signature, expectedSignature)) {
      console.warn("[WEBHOOK] Invalid signature");
      return Response.json({ error: "Invalid signature" }, { status: 403 });
    }
  }

  let body: { eventName?: string; resource?: string; metadata?: Record<string, string> };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Only process verification_completed
  if (body.eventName !== "verification_completed") {
    return Response.json({ received: true });
  }

  const resourceUrl = body.resource as string;
  const metadata = body.metadata as Record<string, string> | undefined;
  const userId = metadata?.userId;

  if (!resourceUrl) {
    return Response.json({ received: true });
  }

  // Find our DB record by userId from metadata
  let verification = null;
  if (userId) {
    verification = await prisma.metaMapVerification.findFirst({
      where: { userId, status: "pending" },
      orderBy: { createdAt: "desc" },
    });
  }

  if (!verification) {
    return Response.json({ received: true });
  }

  // GET the resource URL to get the full verification data
  try {
    const token = await getMetaMapToken();
    const res = await fetch(resourceUrl, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.error("[WEBHOOK] Failed to fetch resource:", res.status);
      // Return 500 so MetaMap retries — otherwise the verification stays pending forever.
      return Response.json({ error: "Failed to fetch resource" }, { status: 500 });
    }

    const fullData = await res.json();

    // Extract ALL data from MetaMap response
    const status = fullData.identity?.status || "verified";
    const identityId = fullData.identity?.id;
    const extractedData: Record<string, unknown> = {};
    let documentType: string | null = null;

    // Documents (cédula fields, facematch, age check, photos)
    if (fullData.documents?.length > 0) {
      const doc = fullData.documents[0];
      documentType = doc.type || null;
      extractedData.documentSubtype = doc.subtype || null;
      extractedData.documentCountry = doc.country || null;

      if (doc.fields) {
        for (const [key, field] of Object.entries(doc.fields as Record<string, { value: string }>)) {
          extractedData[key] = field.value;
        }
      }

      if (doc.steps) {
        for (const step of doc.steps) {
          if (step.id === "facematch" && step.data) extractedData.facematch = step.data;
          if (step.id === "age-check" && step.data) extractedData.ageCheck = step.data;
          if (step.id === "alteration-detection") extractedData.alterationDetection = { status: step.status, error: step.error };
          if (step.id === "template-matching") extractedData.templateMatching = { status: step.status, error: step.error };
        }
      }

      if (doc.photos) extractedData.photos = doc.photos;
    }

    // Top-level steps (selfie, watchlists - ALL of them)
    if (fullData.steps) {
      for (const step of fullData.steps) {
        if (step.id === "selfie" && step.data) {
          extractedData.selfiePhotoUrl = step.data.selfiePhotoUrl;
        }
        if (step.id === "watchlists" && step.data) {
          const wl = step.data as Array<Record<string, unknown>>;
          // Save ALL watchlists, not just hits
          extractedData.watchlists = wl;
          extractedData.watchlistsChecked = wl.length;
          const hits = wl.filter((w) => w.searchResult !== null);
          extractedData.watchlistHits = hits.length;
        }
      }
    }

    // Device fingerprint
    if (fullData.deviceFingerprint) extractedData.deviceFingerprint = fullData.deviceFingerprint;

    // Computed data (age, etc)
    if (fullData.computed) extractedData.computed = fullData.computed;

    // Metadata
    if (fullData.metadata) extractedData._metadata = fullData.metadata;

    // Verification date
    extractedData.verificationDate = new Date().toISOString();

    // Extract the verificationId from the resource URL
    const mmVerifId = resourceUrl.match(/verifications\/([a-f0-9]+)/i)?.[1] || null;

    // Save everything to DB
    await prisma.metaMapVerification.update({
      where: { id: verification.id },
      data: {
        identityId,
        verificationId: mmVerifId,
        status,
        documentType,
        dashboardUrl: fullData.matiDashboardUrl || null,
        extractedData: JSON.stringify(extractedData),
      },
    });
  } catch (e) {
    console.error("[WEBHOOK] Error fetching resource:", e);
    // Return 500 so MetaMap retries
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }

  return Response.json({ received: true });
}
