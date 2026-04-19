import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateTempPassword, sendWelcomeEmail } from "@/lib/email";
import { logAudit } from "@/lib/audit";
import { canPerform, type Action } from "@/lib/rbac";

type SessionExtras = { role?: string; tenantId?: string | null };

async function requireCallerAndPermission(action: Action) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: Response.json({ error: "No autorizado" }, { status: 401 }) };
  }
  const role = (session.user as SessionExtras).role ?? "";
  const tenantId = (session.user as SessionExtras).tenantId ?? null;

  // Super admins are allowed, but still need a tenantId to act on a tenant's users.
  // They get theirs from the session (of the "plataforma" tenant in seed).
  if (!tenantId) {
    return {
      error: Response.json({ error: "Sin tenant asignado" }, { status: 403 }),
    };
  }

  // Load caller with custom role to resolve full permissions.
  const caller = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { customRole: true },
  });
  if (!caller) {
    return { error: Response.json({ error: "No autorizado" }, { status: 401 }) };
  }

  const allowed = canPerform(
    role,
    caller.customRole?.permissions ?? null,
    "user_management",
    action
  );
  if (!allowed) {
    return { error: Response.json({ error: "Acceso denegado" }, { status: 403 }) };
  }

  return { session, userId: session.user.id, role, tenantId };
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as SessionExtras).tenantId ?? null;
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
      customRoleId: true,
      customRole: { select: { id: true, name: true } },
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(users);
}

export async function POST(request: Request) {
  const check = await requireCallerAndPermission("crear");
  if ("error" in check) return check.error;
  const { tenantId, userId } = check;

  const body = await request.json();

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = typeof body.role === "string" ? body.role : "consultor";
  const customRoleId = body.customRoleId || null;

  if (!nombre || !email) {
    return Response.json(
      { error: "Nombre y email son requeridos" },
      { status: 400 }
    );
  }

  // Validate customRoleId (if given) belongs to the same tenant.
  if (customRoleId) {
    const customRole = await prisma.customRole.findFirst({
      where: { id: customRoleId, tenantId },
    });
    if (!customRole) {
      return Response.json(
        { error: "Rol personalizado no encontrado en este tenant" },
        { status: 400 }
      );
    }
  }

  const tempPassword = generateTempPassword();
  const hashedPassword = await bcrypt.hash(tempPassword, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name: nombre,
        email,
        password: hashedPassword,
        role,
        customRoleId,
        tenantId,
        mustChangePassword: true,
        emailVerified: null,
      },
    });

    // Send welcome email (non-blocking failure — user is already created)
    try {
      await sendWelcomeEmail(email, nombre, tempPassword);
    } catch (e) {
      console.error("Failed to send welcome email:", e);
    }

    await logAudit({
      action: "create",
      module: "users",
      userId,
      tenantId,
      details: `Usuario creado: ${user.email} (${user.role}${user.customRoleId ? ", custom:" + user.customRoleId : ""})`,
    });

    return Response.json(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        customRoleId: user.customRoleId,
      },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return Response.json(
        { error: "Ya existe un usuario con ese correo electrónico" },
        { status: 409 }
      );
    }
    console.error("Error creando usuario:", e);
    return Response.json(
      { error: "No se pudo crear el usuario" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const check = await requireCallerAndPermission("editar");
  if ("error" in check) return check.error;
  const { tenantId } = check;

  const body = await request.json();
  const { userId, role: newRole, customRoleId } = body;

  if (!userId) {
    return Response.json({ error: "userId es requerido" }, { status: 400 });
  }
  if (newRole === undefined && customRoleId === undefined) {
    return Response.json(
      { error: "Debe incluirse role o customRoleId" },
      { status: 400 }
    );
  }

  // Verify target user belongs to same tenant
  const targetUser = await prisma.user.findFirst({
    where: { id: userId, tenantId },
  });
  if (!targetUser) {
    return Response.json(
      { error: "Usuario no encontrado en este tenant" },
      { status: 404 }
    );
  }

  // If changing custom role, validate it belongs to the same tenant.
  if (customRoleId) {
    const customRole = await prisma.customRole.findFirst({
      where: { id: customRoleId, tenantId },
    });
    if (!customRole) {
      return Response.json(
        { error: "Rol personalizado no encontrado en este tenant" },
        { status: 400 }
      );
    }
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(newRole !== undefined ? { role: newRole } : {}),
      ...(customRoleId !== undefined ? { customRoleId: customRoleId || null } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      customRoleId: true,
      customRole: { select: { id: true, name: true } },
      createdAt: true,
    },
  });

  return Response.json(updatedUser);
}
