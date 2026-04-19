import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calcularNivelRiesgo } from "@/lib/utils";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("matriz_riesgo");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const dueDiligenceId = searchParams.get("dueDiligenceId");

  const factors = await prisma.riskFactor.findMany({
    where: dueDiligenceId ? { dueDiligenceId } : {
      dueDiligence: { tenantId },
    },
    include: { dueDiligence: { include: { client: true, company: true } } },
    orderBy: { nivelRiesgo: "desc" },
  });

  return Response.json(factors);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const blocked = await requireModuleEnabled("matriz_riesgo");
  if (blocked) return blocked;

  const body = await request.json();
  const nivelRiesgo = calcularNivelRiesgo(body.probabilidad, body.impacto);

  const factor = await prisma.riskFactor.create({
    data: {
      factor: body.factor,
      probabilidad: body.probabilidad,
      impacto: body.impacto,
      nivelRiesgo,
      mitigacion: body.mitigacion,
      dueDiligenceId: body.dueDiligenceId,
    },
  });

  return Response.json(factor, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const blocked = await requireModuleEnabled("matriz_riesgo");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID requerido" }, { status: 400 });
  }

  await prisma.riskFactor.delete({ where: { id } });

  return Response.json({ success: true });
}
