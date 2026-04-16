import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const [
    totalClients, totalCompanies, totalDD, pendingDD, totalReports, highRiskCount,
    ddcTotal, ddcSimplificada, ddcEstandar, ddcReforzada,
    ddcBorradores, ddcPendientesAprobacion, ddcCompletadas,
    totalDocuments, totalVerifications,
    recentDDC
  ] = await Promise.all([
    prisma.client.count({ where: { tenantId } }),
    prisma.company.count({ where: { tenantId } }),
    prisma.dueDiligence.count({ where: { tenantId } }),
    prisma.dueDiligence.count({ where: { tenantId, estado: "pendiente" } }),
    prisma.uAFReport.count({ where: { tenantId } }),
    prisma.dueDiligence.count({ where: { tenantId, nivelRiesgo: "alto" } }),
    prisma.dDCRecord.count({ where: { tenantId } }),
    prisma.dDCRecord.count({ where: { tenantId, tipo: "simplificada" } }),
    prisma.dDCRecord.count({ where: { tenantId, tipo: "estandar" } }),
    prisma.dDCRecord.count({ where: { tenantId, tipo: "reforzada" } }),
    prisma.dDCRecord.count({ where: { tenantId, estado: "borrador" } }),
    prisma.dDCRecord.count({ where: { tenantId, estado: "pendiente_aprobacion" } }),
    prisma.dDCRecord.count({ where: { tenantId, estado: { in: ["completada", "aprobada"] } } }),
    prisma.document.count({ where: { tenantId } }),
    prisma.metaMapVerification.count({ where: { tenantId } }),
    prisma.dDCRecord.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, nombre: true, tipo: true, estado: true, nivelRiesgo: true, createdAt: true },
    }),
  ]);

  return Response.json({
    totalClients,
    totalCompanies,
    totalDD,
    pendingDD,
    totalReports,
    highRiskCount,
    ddcTotal,
    ddcSimplificada,
    ddcEstandar,
    ddcReforzada,
    ddcBorradores,
    ddcPendientesAprobacion,
    ddcCompletadas,
    totalDocuments,
    totalVerifications,
    recentDDC,
  });
}
