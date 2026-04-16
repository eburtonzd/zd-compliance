import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { validatePassword } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }

    const { newPassword } = await request.json();
    if (!newPassword) {
      return Response.json({ error: "Contraseña requerida" }, { status: 400 });
    }

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return Response.json({ error: passwordValidation.errors.join(", ") }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      },
    });

    await logAudit({
      action: "change_password",
      module: "auth",
      userId: session.user.id,
      tenantId: (session.user as any).tenantId || undefined,
      details: "Contraseña cambiada exitosamente",
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Change password error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
