import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Returns active payment methods for any authenticated user (no credentials leaked)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const methods = await prisma.paymentMethod.findMany({
    where: { activo: true },
    orderBy: { orden: "asc" },
    select: {
      id: true,
      codigo: true,
      nombre: true,
      descripcion: true,
      orden: true,
    },
  });

  return Response.json(methods);
}
