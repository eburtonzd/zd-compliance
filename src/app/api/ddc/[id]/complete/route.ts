import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runKYCInvestigation } from "@/lib/kyc-engine";
import { logAudit } from "@/lib/audit";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function POST(
  _req: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]/complete">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const { id } = await ctx.params;

  const record = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
  });

  if (!record) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  if (record.estado !== "borrador" && record.estado !== "en_proceso") {
    return Response.json(
      { error: "Solo se pueden completar registros en estado borrador o en proceso" },
      { status: 400 }
    );
  }

  // Validate required fields based on tipo
  const missingFields: string[] = [];

  // simplificada: nombre, cedula, telefono
  if (!record.nombre) missingFields.push("nombre");
  if (!record.cedula) missingFields.push("cedula");
  if (!record.telefono) missingFields.push("telefono");

  // estandar: + origenFondos, propositoRelacion, actividadEconomica, ingresosMensuales
  if (record.tipo === "estandar" || record.tipo === "reforzada") {
    if (!record.origenFondos) missingFields.push("origenFondos");
    if (!record.propositoRelacion) missingFields.push("propositoRelacion");
    if (!record.actividadEconomica) missingFields.push("actividadEconomica");
    if (!record.ingresosMensuales) missingFields.push("ingresosMensuales");
  }

  // reforzada: + fuenteRiqueza, justificacionRelacion
  if (record.tipo === "reforzada") {
    if (!record.fuenteRiqueza) missingFields.push("fuenteRiqueza");
    if (!record.justificacionRelacion) missingFields.push("justificacionRelacion");
  }

  if (missingFields.length > 0) {
    return Response.json(
      { error: "Campos requeridos faltantes", fields: missingFields },
      { status: 400 }
    );
  }

  // Check metamapObligatorio setting
  const settings = await prisma.platformSettings.findUnique({
    where: { id: "global" },
  });

  if (settings?.metamapObligatorio && !record.metamapVerificationId) {
    return Response.json(
      { error: "Se requiere verificación de identidad vía MetaMap antes de completar la DDC" },
      { status: 400 }
    );
  }

  // If no MetaMap was used, run automatic AML/PEP/sanctions screening
  let kycScreeningData: Record<string, unknown> = {};
  if (!record.metamapVerificationId && record.nombre && record.cedula) {
    try {
      console.log("[DDC COMPLETE] No MetaMap - running KYC screening for:", record.nombre);
      const investigation = await runKYCInvestigation({
        nombre: record.nombre,
        cedula: record.cedula,
        nacionalidad: record.nacionalidad || "",
        ocupacion: record.ocupacion || undefined,
        isPepDeclared: record.pep,
        direccion: record.direccion || undefined,
      });

      kycScreeningData = {
        watchlistData: JSON.stringify([
          { source: "OFAC/SDN", found: investigation.ofac.found, matches: investigation.ofac.matches },
          { source: "PEP Check", found: investigation.pep.isPep, details: investigation.pep.details },
          { source: "Geographic Risk", level: investigation.geographicRisk.riskLevel, factors: investigation.geographicRisk.factors },
        ]),
        watchlistHits: (investigation.ofac.found ? 1 : 0) + (investigation.pep.isPep ? 1 : 0),
        watchlistsChecked: 3,
        nivelRiesgo: investigation.riskLevel === "critico" ? "alto" : investigation.riskLevel,
        metamapExtractedData: JSON.stringify({
          kycInvestigation: {
            id: investigation.id,
            riskScore: investigation.riskScore,
            riskLevel: investigation.riskLevel,
            ofac: investigation.ofac,
            pep: investigation.pep,
            geographicRisk: investigation.geographicRisk,
            actividadRiesgo: investigation.actividadRiesgo,
            riskFactors: investigation.riskFactors,
            recomendacion: investigation.recomendacion,
            requiereEDD: investigation.requiereEDD,
            requiereROS: investigation.requiereROS,
          },
        }),
      };

      console.log("[DDC COMPLETE] KYC screening done. Risk:", investigation.riskLevel, "OFAC:", investigation.ofac.found, "PEP:", investigation.pep.isPep);
    } catch (e) {
      console.error("[DDC COMPLETE] KYC screening error:", e);
    }
  }

  // Determine new estado
  let newEstado: string;
  let completedAt: Date | null = null;

  if (record.tipo === "reforzada") {
    newEstado = "pendiente_aprobacion";
  } else {
    newEstado = "completada";
    completedAt = new Date();
  }

  const updated = await prisma.dDCRecord.update({
    where: { id },
    data: {
      estado: newEstado,
      completedAt,
      ...kycScreeningData,
    },
  });

  await logAudit({
    action: "complete",
    module: "ddc",
    userId: session.user.id,
    tenantId,
    details: `DDC ${record.id} completada - estado: ${newEstado}`,
  });

  // Create notifications
  if (newEstado === "pendiente_aprobacion") {
    const officials = await prisma.user.findMany({
      where: { tenantId, role: { in: ["oficial_cumplimiento", "admin"] } },
    });
    for (const official of officials) {
      await prisma.notification.create({
        data: {
          tipo: "ddc_pendiente_aprobacion",
          titulo: "DDC pendiente de aprobacion",
          mensaje: `La DDC de ${record.nombre || "cliente"} requiere aprobacion.`,
          userId: official.id,
          tenantId,
        },
      });
    }
  } else if (newEstado === "completada") {
    await prisma.notification.create({
      data: {
        tipo: "ddc_completada",
        titulo: "DDC completada",
        mensaje: `La DDC de ${record.nombre || "cliente"} ha sido completada exitosamente.`,
        userId: session.user.id,
        tenantId,
      },
    });
  }

  // Auto-generate ROS if high risk detected
  if ((record.nivelRiesgo === "alto" || kycScreeningData.nivelRiesgo === "alto") || (record.watchlistHits > 0 || (kycScreeningData.watchlistHits as number) > 0)) {
    await prisma.uAFReport.create({
      data: {
        tipo: "ROS",
        descripcion: `Reporte de Operacion Sospechosa generado automaticamente. DDC ${record.id} completada con nivel de riesgo alto o coincidencias en listas de control.`,
        montoOperacion: 0,
        moneda: "USD",
        fechaOperacion: new Date(),
        estado: "borrador",
        nombreCliente: record.nombre || "",
        cedulaCliente: record.cedula || "",
        tipoOperacion: "ddc_alto_riesgo",
        userId: session.user.id,
        tenantId,
      },
    });

    // Notify about auto-generated ROS
    await prisma.notification.create({
      data: {
        tipo: "sistema",
        titulo: "ROS generado automaticamente",
        mensaje: `Se genero un ROS para ${record.nombre || "cliente"} debido a alto riesgo o coincidencias en listas.`,
        userId: session.user.id,
        tenantId,
      },
    });
  }

  // Auto-create MonitoringSchedule for reforzada with frecuenciaMonitoreo
  if (record.tipo === "reforzada" && record.frecuenciaMonitoreo) {
    const { calculateNextScreening } = await import("@/app/api/monitoring/route");
    const proximoScreening = calculateNextScreening(record.frecuenciaMonitoreo);
    await prisma.monitoringSchedule.create({
      data: {
        ddcRecordId: record.id,
        frecuencia: record.frecuenciaMonitoreo,
        proximoScreening,
        tenantId,
      },
    });
  }

  return Response.json(updated);
}
