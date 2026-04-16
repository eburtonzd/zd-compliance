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

  const matrices = await prisma.sectorRiskMatrix.findMany({
    orderBy: { createdAt: "asc" },
  });

  const parsed = matrices.map((m) => ({
    ...m,
    factores: JSON.parse(m.factores),
  }));

  return Response.json(parsed);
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
    const { sector, sectorLabel, descripcion, factores } = body;

    if (!sector || !sectorLabel) {
      return Response.json({ error: "Sector y nombre son requeridos" }, { status: 400 });
    }

    const existing = await prisma.sectorRiskMatrix.findUnique({ where: { sector } });
    if (existing) {
      return Response.json({ error: "Ya existe una matriz para este sector" }, { status: 409 });
    }

    const matrix = await prisma.sectorRiskMatrix.create({
      data: {
        sector,
        sectorLabel,
        descripcion: descripcion || "",
        factores: JSON.stringify(factores || []),
      },
    });

    return Response.json({ ...matrix, factores: JSON.parse(matrix.factores) }, { status: 201 });
  } catch (error: any) {
    console.error("Error creando matriz:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
