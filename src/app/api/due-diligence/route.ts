import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const tipo = searchParams.get("tipo");

  const dueDiligences = await prisma.dueDiligence.findMany({
    where: {
      tenantId,
      ...(tipo ? { tipo } : {}),
    },
    include: { client: true, company: true, riskFactors: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(dueDiligences);
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();

  const dd = await prisma.dueDiligence.update({
    where: { id: body.id },
    data: {
      nivelRiesgo: body.nivelRiesgo,
      estado: body.estado,
      observaciones: body.observaciones,
    },
  });

  return Response.json(dd);
}
