import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMetaMapConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("verificacion_id");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get("clientId");
  const id = searchParams.get("id");

  if (id) {
    const verification = await prisma.metaMapVerification.findFirst({
      where: { id, tenantId },
      include: { client: true },
    });
    return Response.json(verification);
  }

  const verifications = await prisma.metaMapVerification.findMany({
    where: {
      tenantId,
      ...(clientId ? { clientId } : {}),
    },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({
    verifications,
    config: {
      isConfigured: getMetaMapConfig().isConfigured,
    },
  });
}
