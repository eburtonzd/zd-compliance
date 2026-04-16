import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { v4 as uuidv4 } from "uuid";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return Response.json({ error: "Email requerido" }, { status: 400 });
    }

    const rl = rateLimit(`forgot:${email}`, 3, 60 * 60 * 1000);
    if (!rl.allowed) {
      return Response.json({ error: "Demasiados intentos. Intente de nuevo más tarde." }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const resetToken = uuidv4();
      const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken, resetTokenExpiresAt },
      });

      const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${resetToken}`;
      await sendPasswordResetEmail(email, user.name || "", resetUrl);
    }

    // Always return success for security
    return Response.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
