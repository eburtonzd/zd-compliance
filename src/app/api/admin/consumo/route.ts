import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const tenants = await prisma.tenant.findMany({
    include: {
      plan: true,
      _count: {
        select: {
          users: true,
          metaMapVerifications: true,
          metaMapBusinessVerifications: true,
          dueDiligences: true,
          uafReports: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const data = tenants.map((t) => ({
    id: t.id,
    nombre: t.name,
    plan: t.plan?.nombre || "Sin plan",
    precioMensual: t.plan?.precio || 0,
    limiteUsuarios: t.plan?.limiteUsuarios || 0,
    limiteVerificaciones: t.plan?.limiteVerificaciones || 0,
    activo: t.activo,
    usuarios: t._count.users,
    verificacionesKYC: t._count.metaMapVerifications,
    verificacionesKYB: t._count.metaMapBusinessVerifications,
    dueDiligences: t._count.dueDiligences,
    reportesUAF: t._count.uafReports,
  }));

  return Response.json(data);
}
