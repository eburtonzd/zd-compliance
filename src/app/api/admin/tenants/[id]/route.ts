import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/admin/tenants/[id]">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await ctx.params;

  const tenant = await prisma.tenant.findUnique({
    where: { id },
    include: {
      plan: true,
      _count: { select: { users: true } },
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!tenant) {
    return Response.json({ error: "Tenant no encontrado" }, { status: 404 });
  }

  return Response.json(tenant);
}

export async function PUT(
  request: NextRequest,
  ctx: RouteContext<"/api/admin/tenants/[id]">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await ctx.params;
  const body = await request.json();

  const tenant = await prisma.tenant.update({
    where: { id },
    data: {
      name: body.nombre,
      ruc: body.ruc,
      tipo: body.tipo,
      direccion: body.direccion,
      telefono: body.telefono,
      email: body.email,
      activo: body.activo,
      ...(body.planId !== undefined && { planId: body.planId || null }),
    },
    include: { plan: true },
  });

  return Response.json(tenant);
}
