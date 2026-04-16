import { prisma } from "@/lib/prisma";
import { getMetaMapToken } from "@/lib/metamap";
import crypto from "crypto";

export async function POST(request: Request) {
  const signature = request.headers.get("x-signature") || request.headers.get("x-webhook-signature");
  const rawBody = await request.text();
  const body = JSON.parse(rawBody);

  const secret = process.env.METAMAP_WEBHOOK_SECRET;
  if (secret && signature) {
    const expectedSignature = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    if (signature !== expectedSignature) {
      console.warn("[KYB-WEBHOOK] Invalid signature");
      return Response.json({ error: "Invalid signature" }, { status: 403 });
    }
  }

  console.log("[KYB-WEBHOOK] Received:", body.eventName, "resource:", body.resource);

  // Only process verification_completed
  if (body.eventName !== "verification_completed") {
    console.log("[KYB-WEBHOOK] Ignoring event:", body.eventName);
    return Response.json({ received: true });
  }

  const resourceUrl = body.resource as string;
  const metadata = body.metadata as Record<string, string> | undefined;
  const userId = metadata?.userId;

  if (!resourceUrl) {
    console.log("[KYB-WEBHOOK] No resource URL");
    return Response.json({ received: true });
  }

  // Find our DB record by userId from metadata
  let verification = null;
  if (userId) {
    verification = await prisma.metaMapBusinessVerification.findFirst({
      where: { userId, status: "pending" },
      orderBy: { createdAt: "desc" },
    });
  }

  if (!verification) {
    console.log("[KYB-WEBHOOK] No pending verification found for userId:", userId);
    return Response.json({ received: true });
  }

  console.log("[KYB-WEBHOOK] Found DB record:", verification.id, "- Fetching resource:", resourceUrl);

  // GET the resource URL to get the full verification data
  try {
    const token = await getMetaMapToken();
    const res = await fetch(resourceUrl, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.error("[KYB-WEBHOOK] Failed to fetch resource:", res.status);
      return Response.json({ received: true });
    }

    const fullData = await res.json();
    console.log("[KYB-WEBHOOK] Got full data. identity.status:", fullData.identity?.status);

    // Extract ALL data from MetaMap response
    const status = fullData.identity?.status || "verified";
    const identityId = fullData.identity?.id;
    const extractedData: Record<string, unknown> = {};
    let documentType: string | null = null;

    // Documents (business-specific fields)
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

    // Business-specific data
    if (fullData.businessInfo) extractedData.businessInfo = fullData.businessInfo;
    if (fullData.corporateStructure) extractedData.corporateStructure = fullData.corporateStructure;

    // Verification date
    extractedData.verificationDate = new Date().toISOString();

    // Extract the verificationId from the resource URL
    const mmVerifId = resourceUrl.match(/verifications\/([a-f0-9]+)/i)?.[1] || null;

    // Save everything to DB
    await prisma.metaMapBusinessVerification.update({
      where: { id: verification.id },
      data: {
        identityId,
        verificationId: mmVerifId,
        status,
        businessType: documentType,
        dashboardUrl: fullData.matiDashboardUrl || null,
        extractedData: JSON.stringify(extractedData),
      },
    });

    console.log("[KYB-WEBHOOK] Saved to DB:", {
      dbId: verification.id,
      status,
      identityId,
      verificationId: mmVerifId,
      fieldsExtracted: Object.keys(extractedData).length,
    });
  } catch (e) {
    console.error("[KYB-WEBHOOK] Error fetching resource:", e);
  }

  return Response.json({ received: true });
}
