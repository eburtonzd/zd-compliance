import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { rateLimit } from "@/lib/rate-limit";
import { validatePassword } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();
    if (!token || !password) {
      return Response.json({ error: "Token y contrasena requeridos" }, { status: 400 });
    }

    const rl = rateLimit(`reset:${token}`, 3, 15 * 60 * 1000);
    if (!rl.allowed) {
      return Response.json({ error: "Demasiados intentos. Intente de nuevo más tarde." }, { status: 429 });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return Response.json({ error: passwordValidation.errors.join(", ") }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      return Response.json({ error: "Token invalido o expirado" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiresAt: null,
        mustChangePassword: false,
      },
    });

    await logAudit({
      action: "reset_password",
      module: "auth",
      userId: user.id,
      tenantId: user.tenantId || undefined,
      details: "Contraseña restablecida exitosamente",
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
