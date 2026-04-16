import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;

  if (!tenantId && role !== "super_admin") {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const where = role === "super_admin" ? {} : { tenantId };

  const roles = await prisma.customRole.findMany({
    where,
    include: {
      _count: { select: { users: true } },
      tenant: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(roles);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const body = await request.json();
  const { name, permissions } = body;

  if (!name || !permissions) {
    return Response.json({ error: "Nombre y permisos requeridos" }, { status: 400 });
  }

  // Check for duplicate name
  const existing = await prisma.customRole.findUnique({
    where: { tenantId_name: { tenantId, name } },
  });
  if (existing) {
    return Response.json({ error: "Ya existe un rol con ese nombre" }, { status: 409 });
  }

  const customRole = await prisma.customRole.create({
    data: {
      name,
      permissions: JSON.stringify(permissions),
      tenantId,
    },
  });

  return Response.json(customRole, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const body = await request.json();
  const { id, name, permissions } = body;

  if (!id) {
    return Response.json({ error: "ID requerido" }, { status: 400 });
  }

  // Verify role belongs to tenant
  const existingRole = await prisma.customRole.findFirst({
    where: { id, ...(role !== "super_admin" ? { tenantId } : {}) },
  });
  if (!existingRole) {
    return Response.json({ error: "Rol no encontrado" }, { status: 404 });
  }

  const data: any = {};
  if (name) data.name = name;
  if (permissions) data.permissions = JSON.stringify(permissions);

  const updated = await prisma.customRole.update({
    where: { id },
    data,
  });

  return Response.json(updated);
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID requerido" }, { status: 400 });
  }

  // Verify role belongs to tenant and has no users
  const existingRole = await prisma.customRole.findFirst({
    where: { id, ...(role !== "super_admin" ? { tenantId } : {}) },
    include: { _count: { select: { users: true } } },
  });

  if (!existingRole) {
    return Response.json({ error: "Rol no encontrado" }, { status: 404 });
  }

  if (existingRole._count.users > 0) {
    return Response.json({ error: "No se puede eliminar un rol con usuarios asignados" }, { status: 400 });
  }

  await prisma.customRole.delete({ where: { id } });

  return Response.json({ success: true });
}
