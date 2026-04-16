import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM_EMAIL = "ZD Legal <onboarding@resend.dev>";

export async function sendOTP(email: string, otp: string, name?: string) {
  try {
    if (!resend) {
      console.warn("Resend not configured. OTP:", otp);
      return true;
    }
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Codigo de verificacion - ZD Legal Services",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #C5A028;">ZD Legal Services</h2>
          <p>Hola ${name || ""},</p>
          <p>Su codigo de verificacion es:</p>
          <div style="background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #C5A028;">${otp}</span>
          </div>
          <p>Este codigo expira en 10 minutos.</p>
          <p style="color: #666; font-size: 12px;">Si no solicito este codigo, ignore este mensaje.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Error sending OTP email:", error);
    return false;
  }
}

export async function sendWelcomeEmail(email: string, name: string, tempPassword: string) {
  try {
    if (!resend) {
      console.warn("Resend not configured. Temp password for", email, ":", tempPassword);
      return true;
    }
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Bienvenido a ZD Legal Services",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #C5A028;">ZD Legal Services</h2>
          <p>Hola ${name},</p>
          <p>Se ha creado su cuenta en la plataforma de compliance ZD Legal Services.</p>
          <p><strong>Sus credenciales temporales:</strong></p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
            <p style="margin: 5px 0;"><strong>Contrasena temporal:</strong> ${tempPassword}</p>
          </div>
          <p>Al iniciar sesion por primera vez debera:</p>
          <ol>
            <li>Verificar su email con un codigo OTP</li>
            <li>Cambiar su contrasena temporal</li>
          </ol>
          <p style="color: #666; font-size: 12px;">Este es un mensaje automatico, no responda a este correo.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string, name: string, resetUrl: string) {
  try {
    if (!resend) {
      console.warn("Resend not configured. Reset URL:", resetUrl);
      return true;
    }
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Restablecer contrasena - ZD Legal Services",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #C5A028;">ZD Legal Services</h2>
          <p>Hola ${name || ""},</p>
          <p>Recibimos una solicitud para restablecer su contrasena.</p>
          <div style="text-align: center; margin: 25px 0;">
            <a href="${resetUrl}" style="background: #C5A028; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold;">Restablecer Contrasena</a>
          </div>
          <p>Este enlace expira en 1 hora.</p>
          <p style="color: #666; font-size: 12px;">Si no solicito este cambio, ignore este mensaje.</p>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error("Error sending reset email:", error);
    return false;
  }
}

export async function sendStatusChangeEmail(email: string, name: string, ddcNombre: string, nuevoEstado: string) {
  try {
    if (!resend) {
      console.warn("Resend not configured. Status change:", ddcNombre, nuevoEstado);
      return true;
    }
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `DDC ${nuevoEstado} - ZD Legal Services`,
      html: `<div style="font-family:Arial;max-width:500px;margin:0 auto;padding:20px;">
        <h2 style="color:#C5A028;">ZD Legal Services</h2>
        <p>Hola ${name},</p>
        <p>La DDC de <strong>${ddcNombre}</strong> ha cambiado a estado: <strong>${nuevoEstado}</strong>.</p>
        <p>Ingrese a la plataforma para mas detalles.</p>
      </div>`,
    });
    return true;
  } catch (e) {
    console.error("Email alert error:", e);
    return false;
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateTempPassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let password = "";
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}
