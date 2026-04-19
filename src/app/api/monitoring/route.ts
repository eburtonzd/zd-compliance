import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

function calculateNextScreening(frecuencia: string, from: Date = new Date()): Date {
  const next = new Date(from);
  switch (frecuencia) {
    case "mensual":
      next.setMonth(next.getMonth() + 1);
      break;
    case "trimestral":
      next.setMonth(next.getMonth() + 3);
      break;
    case "semestral":
      next.setMonth(next.getMonth() + 6);
      break;
    case "anual":
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      next.setMonth(next.getMonth() + 3);
  }
  return next;
}

export { calculateNextScreening };

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const schedules = await prisma.monitoringSchedule.findMany({
    where: { tenantId },
    orderBy: { proximoScreening: "asc" },
  });

  // Get DDC record info for each schedule
  const ddcIds = schedules.map((s) => s.ddcRecordId);
  const ddcRecords = await prisma.dDCRecord.findMany({
    where: { id: { in: ddcIds } },
    select: { id: true, nombre: true, cedula: true, nivelRiesgo: true },
  });
  const ddcMap = new Map(ddcRecords.map((r) => [r.id, r]));

  const result = schedules.map((s) => ({
    ...s,
    ddcRecord: ddcMap.get(s.ddcRecordId) || null,
  }));

  return Response.json(result);
}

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
  const { ddcRecordId, frecuencia } = body;

  if (!ddcRecordId || !frecuencia) {
    return Response.json({ error: "ddcRecordId y frecuencia son requeridos" }, { status: 400 });
  }

  const validFrecuencias = ["mensual", "trimestral", "semestral", "anual"];
  if (!validFrecuencias.includes(frecuencia)) {
    return Response.json({ error: "Frecuencia invalida" }, { status: 400 });
  }

  const ddcRecord = await prisma.dDCRecord.findFirst({
    where: { id: ddcRecordId, tenantId },
  });

  if (!ddcRecord) {
    return Response.json({ error: "Registro DDC no encontrado" }, { status: 404 });
  }

  const proximoScreening = calculateNextScreening(frecuencia);

  const schedule = await prisma.monitoringSchedule.create({
    data: {
      ddcRecordId,
      frecuencia,
      proximoScreening,
      tenantId,
    },
  });

  return Response.json(schedule);
}
