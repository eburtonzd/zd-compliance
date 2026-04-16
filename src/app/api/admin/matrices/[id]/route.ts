import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/matrices/[id]">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const matrix = await prisma.sectorRiskMatrix.findUnique({ where: { id } });

  if (!matrix) {
    return Response.json({ error: "Matriz no encontrada" }, { status: 404 });
  }

  return Response.json({ ...matrix, factores: JSON.parse(matrix.factores) });
}

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/admin/matrices/[id]">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const existing = await prisma.sectorRiskMatrix.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Matriz no encontrada" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.sector !== undefined) data.sector = body.sector;
    if (body.sectorLabel !== undefined) data.sectorLabel = body.sectorLabel;
    if (body.descripcion !== undefined) data.descripcion = body.descripcion;
    if (body.factores !== undefined) data.factores = JSON.stringify(body.factores);
    if (body.activo !== undefined) data.activo = body.activo;

    const updated = await prisma.sectorRiskMatrix.update({ where: { id }, data });

    return Response.json({ ...updated, factores: JSON.parse(updated.factores) });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return Response.json({ error: "Ya existe una matriz para este sector" }, { status: 409 });
    }
    console.error("Error actualizando matriz:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/matrices/[id]">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const matrix = await prisma.sectorRiskMatrix.findUnique({ where: { id } });

  if (!matrix) {
    return Response.json({ error: "Matriz no encontrada" }, { status: 404 });
  }

  // Check if any tenant uses this sector
  const tenantsUsing = await prisma.tenant.count({
    where: { tipo: matrix.sector },
  });

  if (tenantsUsing > 0) {
    return Response.json(
      { error: `No se puede eliminar: ${tenantsUsing} tenant(s) usan este sector` },
      { status: 409 }
    );
  }

  await prisma.sectorRiskMatrix.delete({ where: { id } });

  return Response.json({ success: true });
}
