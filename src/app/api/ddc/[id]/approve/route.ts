import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { sendStatusChangeEmail } from "@/lib/email";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]/approve">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const role = (session.user as any).role as string;
  if (!hasPermission(role, "dd_personas", "aprobar")) {
    return Response.json({ error: "No tiene permisos para aprobar" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const record = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
  });

  if (!record) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  if (record.estado !== "pendiente_aprobacion") {
    return Response.json(
      { error: "Solo se pueden aprobar registros pendientes de aprobación" },
      { status: 400 }
    );
  }

  const body = await request.json();
  const { aprobado } = body;

  if (typeof aprobado !== "boolean") {
    return Response.json({ error: "El campo 'aprobado' es requerido" }, { status: 400 });
  }

  const updated = await prisma.dDCRecord.update({
    where: { id },
    data: {
      estado: aprobado ? "aprobada" : "rechazada",
      aprobadoPor: session.user.id,
      ...(aprobado ? { completedAt: new Date() } : {}),
    },
  });

  await logAudit({
    action: aprobado ? "approve" : "reject",
    module: "ddc",
    userId: session.user.id,
    tenantId,
    details: `DDC ${record.id} ${aprobado ? "aprobada" : "rechazada"}`,
  });

  // Notify the DDC creator
  if (record.userId !== session.user.id) {
    await prisma.notification.create({
      data: {
        tipo: aprobado ? "ddc_aprobada" : "ddc_rechazada",
        titulo: aprobado ? "DDC aprobada" : "DDC rechazada",
        mensaje: aprobado
          ? `La DDC de ${record.nombre || "cliente"} ha sido aprobada.`
          : `La DDC de ${record.nombre || "cliente"} ha sido rechazada.`,
        userId: record.userId,
        tenantId,
      },
    });
  }

  // Send email to DDC creator about status change
  const creator = await prisma.user.findUnique({ where: { id: record.userId } });
  if (creator?.email) {
    await sendStatusChangeEmail(creator.email, creator.name || "", record.nombre || "cliente", aprobado ? "Aprobada" : "Rechazada");
  }

  return Response.json(updated);
}
