import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";

const FINAL_STATUSES = ["verified", "reviewNeeded", "rejected"];

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("verificacion_empresa");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID requerido" }, { status: 400 });
  }

  const verification = await prisma.metaMapBusinessVerification.findFirst({
    where: { id, tenantId },
  });

  if (!verification) {
    console.log("[KYB-POLL] Record not found for id:", id);
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  console.log("[KYB-POLL] Checking DB record:", {
    id: verification.id,
    status: verification.status,
    hasExtractedData: !!verification.extractedData,
  });

  // The webhook updates the status when MetaMap sends verification_completed.
  // We just check if the DB has been updated by the webhook.
  if (FINAL_STATUSES.includes(verification.status)) {
    console.log("[KYB-POLL] Webhook already updated! Status:", verification.status);
    return Response.json({ status: verification.status, updated: true, verification });
  }

  console.log("[KYB-POLL] Still pending. Waiting for webhook to update...");
  return Response.json({ status: "pending", updated: false, verification });
}
