import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/admin/payment-methods/[id]">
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

  try {
    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.nombre !== undefined) data.nombre = body.nombre;
    if (body.descripcion !== undefined) data.descripcion = body.descripcion;
    if (body.activo !== undefined) data.activo = Boolean(body.activo);
    if (body.orden !== undefined) data.orden = Number(body.orden);
    if (body.config !== undefined) {
      data.config = body.config ? JSON.stringify(body.config) : null;
    }

    const method = await prisma.paymentMethod.update({
      where: { id },
      data,
    });

    return Response.json({
      ...method,
      config: method.config ? safeParse(method.config) : null,
    });
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err?.code === "P2025") {
      return Response.json(
        { error: "Método de pago no encontrado" },
        { status: 404 }
      );
    }
    console.error("Error actualizando método de pago:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/payment-methods/[id]">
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

  const count = await prisma.payment.count({ where: { paymentMethodId: id } });
  if (count > 0) {
    return Response.json(
      { error: `No se puede eliminar: ${count} pago(s) usan este método` },
      { status: 400 }
    );
  }

  try {
    await prisma.paymentMethod.delete({ where: { id } });
    return Response.json({ success: true });
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err?.code === "P2025") {
      return Response.json(
        { error: "Método de pago no encontrado" },
        { status: 404 }
      );
    }
    console.error("Error eliminando método de pago:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
