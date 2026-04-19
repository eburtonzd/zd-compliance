import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMetaMapBusinessConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as { tenantId?: string }).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("verificacion_empresa");
  if (blocked) return blocked;

  const config = getMetaMapBusinessConfig();
  if (!config.isConfigured) {
    return Response.json({ error: "MetaMap no está configurado" }, { status: 503 });
  }

  const body = await request.json();

  // Only create a local DB record.
  // The MetaMap SDK button creates the real verification on their side.
  // The frontend will intercept the SDK's network call to capture the
  // real verificationId and save it via PUT.
  const verification = await prisma.metaMapBusinessVerification.create({
    data: {
      status: "pending",
      flowId: config.flowId,
      userId: session.user.id,
      companyId: body.companyId || null,
      tenantId,
    },
  });

  return Response.json({
    verificationId: verification.id,
  });
}

// Called by the frontend to save the real MetaMap IDs captured from the SDK
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as { tenantId?: string }).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const body = await request.json();

  const verification = await prisma.metaMapBusinessVerification.findFirst({
    where: { id: body.verificationId, userId: session.user.id, tenantId },
  });

  if (!verification) {
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  const updated = await prisma.metaMapBusinessVerification.update({
    where: { id: verification.id },
    data: {
      identityId: body.identityId || verification.identityId,
      verificationId: body.metamapVerificationId || verification.verificationId,
    },
  });

  return Response.json(updated);
}
