import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMetaMapToken } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const blocked = await requireModuleEnabled("verificacion_id");
  if (blocked) return blocked;

  const body = await request.json();
  const { verificationId, metamapUrl, metamapVerificationId, metamapIdentityId } = body;

  if (!verificationId) {
    return Response.json({ error: "verificationId requerido" }, { status: 400 });
  }

  // Find our DB record
  const verification = await prisma.metaMapVerification.findFirst({
    where: { id: verificationId, userId: session.user.id },
  });

  if (!verification) {
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  const token = await getMetaMapToken();

  // Determine which MetaMap ID to use
  let mmVerifId = metamapVerificationId || metamapIdentityId;

  // Extract ID from URL if provided (e.g. https://api.prod.metamap.com/v2/verifications/69ce113ebc349ec4fe370687)
  if (!mmVerifId && metamapUrl) {
    const match = metamapUrl.match(/verifications\/([a-f0-9]+)/i) ||
                  metamapUrl.match(/identities\/([a-f0-9]+)/i) ||
                  metamapUrl.match(/([a-f0-9]{24})/);
    if (match) {
      mmVerifId = match[1];
    }
  }

  if (!mmVerifId) {
    return Response.json({ error: "No se pudo determinar el ID de MetaMap. Pegue la URL completa." }, { status: 400 });
  }

  // Try fetching as a verification first, then as an identity
  let fullData: Record<string, unknown> | null = null;

  for (const url of [
    `https://api.prod.metamap.com/v2/verifications/${mmVerifId}`,
    `https://api.getmati.com/v2/verifications/${mmVerifId}`,
    `https://api.prod.metamap.com/v2/identities/${mmVerifId}`,
    `https://api.getmati.com/v2/identities/${mmVerifId}`,
  ]) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        fullData = await res.json();
        break;
      }
    } catch {
      continue;
    }
  }

  if (!fullData) {
    return Response.json({ error: "No se encontró la verificación en MetaMap con ese ID." }, { status: 404 });
  }

  // Extract all the data
  const status = (fullData.identity as Record<string, string>)?.status ||
                 (fullData as Record<string, string>).status || "verified";
  const identityId = (fullData.identity as Record<string, string>)?.id ||
                     (fullData as Record<string, string>)._id || mmVerifId;

  const extractedData: Record<string, unknown> = {};
  let documentType: string | null = null;

  // Documents
  const documents = fullData.documents as Array<Record<string, unknown>> | undefined;
  if (documents && documents.length > 0) {
    const doc = documents[0];
    documentType = (doc.type as string) || null;

    const fields = doc.fields as Record<string, { value: string }> | undefined;
    if (fields) {
      for (const [key, field] of Object.entries(fields)) {
        extractedData[key] = field.value;
      }
    }

    const docSteps = doc.steps as Array<Record<string, unknown>> | undefined;
    if (docSteps) {
      for (const step of docSteps) {
        if (step.id === "facematch" && step.data) extractedData.facematch = step.data;
        if (step.id === "age-check" && step.data) extractedData.ageCheck = step.data;
      }
    }

    if (doc.photos) extractedData.photos = doc.photos;
  }

  // Steps
  const steps = fullData.steps as Array<Record<string, unknown>> | undefined;
  if (steps) {
    for (const step of steps) {
      if (step.id === "selfie" && step.data) {
        extractedData.selfiePhotoUrl = (step.data as Record<string, string>).selfiePhotoUrl;
      }
      if (step.id === "watchlists" && step.data) {
        const wl = step.data as Array<Record<string, unknown>>;
        extractedData.watchlistsChecked = wl.length;
        const hits = wl.filter((w) => w.searchResult !== null);
        extractedData.watchlistHits = hits.length;
        if (hits.length > 0) extractedData.watchlistMatches = hits;
      }
    }
  }

  if (fullData.metadata) extractedData._metadata = fullData.metadata;

  // Save to DB
  const updated = await prisma.metaMapVerification.update({
    where: { id: verification.id },
    data: {
      identityId,
      status,
      documentType,
      extractedData: JSON.stringify(extractedData),
    },
  });

  return Response.json({
    status,
    updated: true,
    verification: updated,
  });
}
