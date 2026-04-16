import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/planes/[id]">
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

  const plan = await prisma.plan.findUnique({
    where: { id },
    include: { _count: { select: { tenants: true } } },
  });

  if (!plan) {
    return Response.json({ error: "Plan no encontrado" }, { status: 404 });
  }

  return Response.json({
    id: plan.id,
    nombre: plan.nombre,
    precio: plan.precio,
    limiteUsuarios: plan.limiteUsuarios,
    limiteVerificaciones: plan.limiteVerificaciones,
    modulosActivos: JSON.parse(plan.modulosActivos),
    features: plan.features ? JSON.parse(plan.features) : [],
    recomendado: plan.recomendado,
    activo: plan.activo,
    orden: plan.orden,
    tenants: plan._count.tenants,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  });
}

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/admin/planes/[id]">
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

  const existing = await prisma.plan.findUnique({ where: { id } });
  if (!existing) {
    return Response.json({ error: "Plan no encontrado" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.nombre !== undefined) data.nombre = body.nombre;
    if (body.precio !== undefined) data.precio = Number(body.precio);
    if (body.limiteUsuarios !== undefined) data.limiteUsuarios = Number(body.limiteUsuarios);
    if (body.limiteVerificaciones !== undefined) data.limiteVerificaciones = Number(body.limiteVerificaciones);
    if (body.modulosActivos !== undefined) data.modulosActivos = JSON.stringify(body.modulosActivos);
    if (body.features !== undefined) data.features = JSON.stringify(body.features);
    if (body.recomendado !== undefined) data.recomendado = body.recomendado;
    if (body.activo !== undefined) data.activo = body.activo;
    if (body.orden !== undefined) data.orden = Number(body.orden);

    const updated = await prisma.plan.update({ where: { id }, data });

    return Response.json({
      id: updated.id,
      nombre: updated.nombre,
      precio: updated.precio,
      limiteUsuarios: updated.limiteUsuarios,
      limiteVerificaciones: updated.limiteVerificaciones,
      modulosActivos: JSON.parse(updated.modulosActivos),
      features: updated.features ? JSON.parse(updated.features) : [],
      recomendado: updated.recomendado,
      activo: updated.activo,
      orden: updated.orden,
    });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return Response.json({ error: "Ya existe un plan con ese nombre" }, { status: 409 });
    }
    console.error("Error actualizando plan:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/planes/[id]">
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

  const plan = await prisma.plan.findUnique({
    where: { id },
    include: { _count: { select: { tenants: true } } },
  });

  if (!plan) {
    return Response.json({ error: "Plan no encontrado" }, { status: 404 });
  }

  if (plan._count.tenants > 0) {
    return Response.json(
      { error: `No se puede eliminar: ${plan._count.tenants} tenant(s) usan este plan` },
      { status: 409 }
    );
  }

  await prisma.plan.delete({ where: { id } });

  return Response.json({ success: true });
}
