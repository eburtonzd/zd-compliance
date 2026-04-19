import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]">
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
    include: { user: { select: { name: true, email: true } } },
  });

  if (!record) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  return Response.json(record);
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]">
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

  const existing = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
  });

  if (!existing) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  if (existing.estado !== "borrador" && existing.estado !== "en_proceso") {
    return Response.json(
      { error: "Solo se pueden editar registros en estado borrador o en proceso" },
      { status: 400 }
    );
  }

  const body = await request.json();

  // Remove fields that should not be set directly
  const { id: _id, createdAt: _ca, updatedAt: _ua, tenantId: _tid, userId: _uid, ...updateData } = body;

  // Track changes for history log
  const changes: { campo: string; valorAnterior: string | null; valorNuevo: string | null }[] = [];
  for (const [key, value] of Object.entries(updateData)) {
    const currentVal = existing[key as keyof typeof existing];
    if (currentVal !== value && key !== "id") {
      changes.push({
        campo: key,
        valorAnterior: String(currentVal ?? ""),
        valorNuevo: String(value ?? ""),
      });
    }
  }

  const record = await prisma.dDCRecord.update({
    where: { id },
    data: updateData,
  });

  // Save change log entries
  for (const change of changes) {
    await prisma.dDCChangeLog.create({
      data: {
        ddcRecordId: id,
        ...change,
        userId: session.user.id,
      },
    });
  }

  return Response.json(record);
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]">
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

  const existing = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
  });

  if (!existing) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  if (existing.estado === "borrador") {
    await prisma.dDCRecord.delete({ where: { id } });
    return Response.json({ message: "Registro eliminado" });
  }

  const record = await prisma.dDCRecord.update({
    where: { id },
    data: { estado: "cancelada" },
  });

  return Response.json(record);
}
