import { Resend } from "resend";

const FROM_EMAIL = "ZD Legal <onboarding@resend.dev>";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendInvoiceEmail(params: {
  email: string;
  tenantName: string;
  planName: string;
  amount: number;
  paymentDate: Date;
  reference: string;
  cardLast4?: string;
  nextPaymentDate?: Date;
}) {
  const formattedDate = params.paymentDate.toLocaleDateString("es-PA", { year: "numeric", month: "long", day: "numeric" });
  const nextDate = params.nextPaymentDate?.toLocaleDateString("es-PA", { year: "numeric", month: "long", day: "numeric" });

  try {
    await getResend().emails.send({
      from: FROM_EMAIL,
      to: params.email,
      subject: `Factura - ZD Legal Services - ${formattedDate}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;background:#fafafa;">
          <div style="background:#1a1a2e;padding:30px;border-radius:12px 12px 0 0;text-align:center;">
            <h1 style="color:#d4af37;margin:0;font-size:24px;">ZD Legal Services</h1>
            <p style="color:#aaa;margin:5px 0 0;">Factura de Suscripcion</p>
          </div>
          <div style="background:#fff;padding:30px;border:1px solid #e5e7eb;">
            <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
              <tr><td style="padding:8px 0;color:#666;">Empresa:</td><td style="padding:8px 0;font-weight:bold;text-align:right;">${params.tenantName}</td></tr>
              <tr><td style="padding:8px 0;color:#666;">Plan:</td><td style="padding:8px 0;font-weight:bold;text-align:right;">${params.planName}</td></tr>
              <tr><td style="padding:8px 0;color:#666;">Referencia:</td><td style="padding:8px 0;text-align:right;">${params.reference}</td></tr>
              <tr><td style="padding:8px 0;color:#666;">Fecha de Pago:</td><td style="padding:8px 0;text-align:right;">${formattedDate}</td></tr>
              ${params.cardLast4 ? `<tr><td style="padding:8px 0;color:#666;">Tarjeta:</td><td style="padding:8px 0;text-align:right;">****${params.cardLast4}</td></tr>` : ""}
            </table>
            <div style="background:#f8f8f0;border:2px solid #d4af37;border-radius:8px;padding:20px;text-align:center;margin:20px 0;">
              <p style="margin:0;color:#666;font-size:14px;">Monto Cobrado</p>
              <p style="margin:5px 0 0;font-size:32px;font-weight:bold;color:#1a1a2e;">$${params.amount.toFixed(2)}</p>
              <p style="margin:5px 0 0;color:#666;font-size:12px;">USD</p>
            </div>
            ${nextDate ? `<p style="text-align:center;color:#666;font-size:13px;">Proximo cobro: <strong>${nextDate}</strong></p>` : ""}
          </div>
          <div style="background:#1a1a2e;padding:20px;border-radius:0 0 12px 12px;text-align:center;">
            <p style="color:#888;font-size:12px;margin:0;">ZD Legal Services - Plataforma de Compliance</p>
            <p style="color:#666;font-size:11px;margin:5px 0 0;">info@zdpanama.com | +507 6688-0480</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (e) {
    console.error("Invoice email error:", e);
    return false;
  }
}
