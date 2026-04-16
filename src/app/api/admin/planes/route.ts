import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const planes = await prisma.plan.findMany({
    orderBy: { orden: "asc" },
    include: {
      _count: { select: { tenants: true } },
    },
  });

  const data = planes.map((p) => ({
    id: p.id,
    nombre: p.nombre,
    precio: p.precio,
    limiteUsuarios: p.limiteUsuarios,
    limiteVerificaciones: p.limiteVerificaciones,
    modulosActivos: JSON.parse(p.modulosActivos),
    features: p.features ? JSON.parse(p.features) : [],
    recomendado: p.recomendado,
    activo: p.activo,
    orden: p.orden,
    tenants: p._count.tenants,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  return Response.json(data);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { nombre, precio, limiteUsuarios, limiteVerificaciones, modulosActivos, features, recomendado, orden } = body;

    if (!nombre || precio == null || limiteUsuarios == null || limiteVerificaciones == null) {
      return Response.json({ error: "Campos requeridos: nombre, precio, limiteUsuarios, limiteVerificaciones" }, { status: 400 });
    }

    const plan = await prisma.plan.create({
      data: {
        nombre,
        precio: Number(precio),
        limiteUsuarios: Number(limiteUsuarios),
        limiteVerificaciones: Number(limiteVerificaciones),
        modulosActivos: JSON.stringify(modulosActivos || []),
        features: JSON.stringify(features || []),
        recomendado: recomendado || false,
        orden: orden != null ? Number(orden) : 0,
      },
    });

    return Response.json(plan, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return Response.json({ error: "Ya existe un plan con ese nombre" }, { status: 409 });
    }
    console.error("Error creando plan:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
