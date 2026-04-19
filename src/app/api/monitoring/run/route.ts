import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runKYCInvestigation } from "@/lib/kyc-engine";
import { calculateNextScreening } from "@/app/api/monitoring/route";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const body = await request.json();
  const { scheduleId } = body;

  if (!scheduleId) {
    return Response.json({ error: "scheduleId es requerido" }, { status: 400 });
  }

  const schedule = await prisma.monitoringSchedule.findFirst({
    where: { id: scheduleId, tenantId },
  });

  if (!schedule) {
    return Response.json({ error: "Schedule no encontrado" }, { status: 404 });
  }

  const ddcRecord = await prisma.dDCRecord.findFirst({
    where: { id: schedule.ddcRecordId },
  });

  if (!ddcRecord || !ddcRecord.nombre || !ddcRecord.cedula) {
    return Response.json({ error: "Registro DDC no encontrado o incompleto" }, { status: 404 });
  }

  try {
    const investigation = await runKYCInvestigation({
      nombre: ddcRecord.nombre,
      cedula: ddcRecord.cedula,
      nacionalidad: ddcRecord.nacionalidad || "",
      ocupacion: ddcRecord.ocupacion || undefined,
      isPepDeclared: ddcRecord.pep,
      direccion: ddcRecord.direccion || undefined,
    });

    const resultado = JSON.stringify({
      id: investigation.id,
      riskScore: investigation.riskScore,
      riskLevel: investigation.riskLevel,
      ofacFound: investigation.ofac.found,
      pepFound: investigation.pep.isPep,
      timestamp: new Date().toISOString(),
    });

    const now = new Date();
    const proximoScreening = calculateNextScreening(schedule.frecuencia, now);

    await prisma.monitoringSchedule.update({
      where: { id: scheduleId },
      data: {
        ultimoScreening: now,
        proximoScreening,
        resultadoUltimo: resultado,
      },
    });

    // Update DDC record with new screening data
    await prisma.dDCRecord.update({
      where: { id: ddcRecord.id },
      data: {
        watchlistData: JSON.stringify([
          { source: "OFAC/SDN", found: investigation.ofac.found, matches: investigation.ofac.matches },
          { source: "PEP Check", found: investigation.pep.isPep, details: investigation.pep.details },
          { source: "Geographic Risk", level: investigation.geographicRisk.riskLevel, factors: investigation.geographicRisk.factors },
        ]),
        watchlistHits: (investigation.ofac.found ? 1 : 0) + (investigation.pep.isPep ? 1 : 0),
        watchlistsChecked: 3,
      },
    });

    // Notify if hits found
    if (investigation.ofac.found || investigation.pep.isPep) {
      await prisma.notification.create({
        data: {
          tipo: "sistema",
          titulo: "Alerta de monitoreo continuo",
          mensaje: `Re-screening de ${ddcRecord.nombre}: se encontraron coincidencias en listas de control.`,
          userId: session.user.id,
          tenantId,
        },
      });
    }

    return Response.json({ success: true, resultado: JSON.parse(resultado) });
  } catch (e) {
    console.error("[MONITORING RUN] Error:", e);
    return Response.json({ error: "Error ejecutando re-screening" }, { status: 500 });
  }
}
