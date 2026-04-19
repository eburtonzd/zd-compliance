import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { parseWebhook } from "@/lib/paguelofacil";

// Webhook from PagueloFacil — NO auth, but validated via:
//   1. IP whitelist (if config.allowedIps is set)
//   2. HMAC signature (if config.webhookSecret is set)
//   3. Amount must match payment.monto in DB
//
// Webhook-related settings live in PaymentMethod.config (JSON):
//   { cclw, token, sandbox, webhookSecret?, allowedIps?: string[] }

function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip");
}

async function getWebhookSettings(): Promise<{
  webhookSecret: string | null;
  allowedIps: string[];
}> {
  const method = await prisma.paymentMethod.findUnique({
    where: { codigo: "paguelofacil" },
  });
  if (!method?.config) return { webhookSecret: null, allowedIps: [] };
  try {
    const config = JSON.parse(method.config);
    return {
      webhookSecret: typeof config.webhookSecret === "string" ? config.webhookSecret : null,
      allowedIps: Array.isArray(config.allowedIps) ? config.allowedIps : [],
    };
  } catch {
    return { webhookSecret: null, allowedIps: [] };
  }
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

export async function POST(request: Request) {
  try {
    const { webhookSecret, allowedIps } = await getWebhookSettings();

    // 1. IP whitelist
    if (allowedIps.length > 0) {
      const clientIp = getClientIp(request);
      if (!clientIp || !allowedIps.includes(clientIp)) {
        return Response.json({ error: "IP no autorizada" }, { status: 403 });
      }
    }

    // 2. Read raw body (needed for HMAC before parsing)
    const rawBody = await request.text();
    const contentType = request.headers.get("content-type") || "";

    // 3. HMAC signature
    if (webhookSecret) {
      const signature =
        request.headers.get("x-webhook-signature") ||
        request.headers.get("x-paguelofacil-signature");
      if (!signature) {
        return Response.json({ error: "Firma faltante" }, { status: 403 });
      }
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");
      if (!timingSafeEqualStr(signature, expected)) {
        return Response.json({ error: "Firma inválida" }, { status: 403 });
      }
    }

    // 4. Parse body
    let body: Record<string, unknown> = {};
    if (contentType.includes("application/json")) {
      try {
        body = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        body = {};
      }
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      const params = new URLSearchParams(rawBody);
      params.forEach((v, k) => {
        body[k] = v;
      });
    } else {
      // Last-resort: try JSON
      try {
        body = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        body = {};
      }
    }

    const parsed = parseWebhook(body);
    if (!parsed) {
      return Response.json(
        { error: "Webhook inválido: falta reference" },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: parsed.reference },
    });
    if (!payment) {
      return Response.json({ error: "Pago no encontrado" }, { status: 404 });
    }

    // 5. Amount validation — prevent underpayment attacks
    if (parsed.amount > 0 && Math.abs(parsed.amount - payment.monto) > 0.01) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          estado: "fallido",
          detalles: JSON.stringify({
            ...parsed.details,
            _rejected: "amount_mismatch",
            received: parsed.amount,
            expected: payment.monto,
          }),
        },
      });
      return Response.json({ error: "Monto no coincide" }, { status: 400 });
    }

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        estado: parsed.status,
        transactionId: parsed.transactionId || payment.transactionId,
        detalles: JSON.stringify(parsed.details),
        fechaPago:
          parsed.status === "completado" ? new Date() : payment.fechaPago,
      },
    });

    // If completed: update tenant.planId to the payment's planId
    if (parsed.status === "completado" && updated.planId) {
      await prisma.tenant.update({
        where: { id: updated.tenantId },
        data: { planId: updated.planId },
      });
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Error procesando webhook PagueloFacil:", error);
    return new Response(`Webhook error: ${(error as Error).message}`, {
      status: 400,
    });
  }
}
