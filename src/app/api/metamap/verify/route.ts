import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMetaMapConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("verificacion_id");
  if (blocked) return blocked;

  const config = getMetaMapConfig();
  if (!config.isConfigured) {
    return Response.json({ error: "MetaMap no está configurado" }, { status: 503 });
  }

  try {
    const body = await request.json();

    const verification = await prisma.metaMapVerification.create({
      data: {
        status: "pending",
        flowId: config.flowId,
        userId: session.user.id,
        clientId: body.clientId || null,
        tenantId,
      },
    });

    return Response.json({
      verificationId: verification.id,
    });
  } catch (error) {
    console.error("[VERIFY POST] Error:", error);
    return Response.json({ error: "Error interno al crear verificación" }, { status: 500 });
  }
}

// Called by the frontend to save the real MetaMap IDs captured from the SDK
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const tenantId = (session.user as any).tenantId;
  const body = await request.json();

  const verification = await prisma.metaMapVerification.findFirst({
    where: { id: body.verificationId, userId: session.user.id, tenantId },
  });

  if (!verification) {
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  const updated = await prisma.metaMapVerification.update({
    where: { id: verification.id },
    data: {
      identityId: body.identityId || verification.identityId,
      verificationId: body.metamapVerificationId || verification.verificationId,
    },
  });

  console.log("[VERIFY PUT] Saved MetaMap IDs:", {
    dbId: updated.id,
    identityId: updated.identityId,
    verificationId: updated.verificationId,
  });

  return Response.json(updated);
}
