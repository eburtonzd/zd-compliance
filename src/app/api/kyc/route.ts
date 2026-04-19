import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runKYCInvestigation } from "@/lib/kyc-engine";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("kyc_investigacion");
  if (blocked) return blocked;

  const body = await request.json();

  if (!body.nombre || !body.cedula || !body.nacionalidad) {
    return Response.json(
      { error: "Nombre, cedula y nacionalidad son requeridos" },
      { status: 400 }
    );
  }

  // Run full KYC investigation
  const investigation = await runKYCInvestigation({
    nombre: body.nombre,
    cedula: body.cedula,
    nacionalidad: body.nacionalidad,
    ocupacion: body.ocupacion,
    isPepDeclared: body.pep === true || body.pep === "true",
    cargo: body.cargo,
    direccion: body.direccion,
    paisesVinculados: body.paisesVinculados,
  });

  // Save to client if exists
  if (body.clientId) {
    const dd = await prisma.dueDiligence.findFirst({
      where: { clientId: body.clientId, tenantId },
    });

    if (dd) {
      await prisma.dueDiligence.update({
        where: { id: dd.id },
        data: {
          nivelRiesgo: investigation.riskLevel === "critico" ? "alto" : investigation.riskLevel,
          observaciones: `KYC ${investigation.id}: Score ${investigation.riskScore}/100 - ${investigation.riskLevel.toUpperCase()}. ${investigation.recomendacion}`,
        },
      });
    }
  }

  return Response.json(investigation);
}
