import { prisma } from "@/lib/prisma";
import { sendOTP, generateOTP } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return Response.json({ error: "Email requerido" }, { status: 400 });
    }

    const rl = rateLimit(`otp-send:${email}`, 3, 15 * 60 * 1000);
    if (!rl.allowed) {
      return Response.json({ error: "Demasiados intentos. Intente de nuevo más tarde." }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Return success even if not found (security)
      return Response.json({ success: true });
    }

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCode: otp, otpExpiresAt },
    });

    await sendOTP(email, otp, user.name || undefined);

    return Response.json({ success: true });
  } catch (error) {
    console.error("OTP generation error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { email, otp } = await request.json();
    if (!email || !otp) {
      return Response.json({ error: "Email y codigo requeridos" }, { status: 400 });
    }

    const rl = rateLimit(`otp-verify:${email}`, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      return Response.json({ error: "Demasiados intentos. Intente de nuevo más tarde." }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return Response.json({ error: "Codigo invalido" }, { status: 400 });
    }

    if (!user.otpCode || user.otpCode !== otp) {
      return Response.json({ error: "Codigo invalido" }, { status: 400 });
    }

    if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
      return Response.json({ error: "Codigo expirado" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: new Date(),
        otpCode: null,
        otpExpiresAt: null,
      },
    });

    await logAudit({
      action: "verify_otp",
      module: "auth",
      userId: user.id,
      tenantId: user.tenantId || undefined,
      details: `OTP verificado para ${email}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("OTP verification error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
