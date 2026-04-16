import { prisma } from "@/lib/prisma";

export async function GET() {
  const planes = await prisma.plan.findMany({
    where: { activo: true },
    orderBy: { orden: "asc" },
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
    orden: p.orden,
  }));

  return Response.json(data);
}
