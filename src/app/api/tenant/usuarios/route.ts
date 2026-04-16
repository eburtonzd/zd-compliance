import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateTempPassword, sendWelcomeEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: { tenantId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(users);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;
  if (role !== "admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const body = await request.json();
  const tempPassword = generateTempPassword();
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  const user = await prisma.user.create({
    data: {
      name: body.nombre,
      email: body.email,
      password: hashedPassword,
      role: body.role,
      tenantId,
      mustChangePassword: true,
      emailVerified: null,
    },
  });

  // Send welcome email with temp password
  await sendWelcomeEmail(body.email, body.nombre, tempPassword);

  await logAudit({
    action: "create",
    module: "users",
    userId: session.user.id,
    tenantId,
    details: `Usuario creado: ${user.email} (${user.role})`,
  });

  return Response.json(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    { status: 201 }
  );
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  const tenantId = (session.user as any).tenantId;
  if (role !== "admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const body = await request.json();
  const { userId, role: newRole } = body;

  if (!userId || !newRole) {
    return Response.json({ error: "userId y role son requeridos" }, { status: 400 });
  }

  // Verify user belongs to same tenant
  const targetUser = await prisma.user.findFirst({
    where: { id: userId, tenantId },
  });

  if (!targetUser) {
    return Response.json({ error: "Usuario no encontrado en este tenant" }, { status: 404 });
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return Response.json(updatedUser);
}
