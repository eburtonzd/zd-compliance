import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMetaMapBusinessConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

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
  const companyId = searchParams.get("companyId");
  const id = searchParams.get("id");

  if (id) {
    const verification = await prisma.metaMapBusinessVerification.findFirst({
      where: { id, tenantId },
      include: { company: true },
    });
    return Response.json(verification);
  }

  const verifications = await prisma.metaMapBusinessVerification.findMany({
    where: {
      tenantId,
      ...(companyId ? { companyId } : {}),
    },
    include: { company: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({
    verifications,
    config: {
      isConfigured: getMetaMapBusinessConfig().isConfigured,
    },
  });
}
