import { prisma } from "@/lib/prisma";
import { parseWebhook } from "@/lib/paguelofacil";

// Webhook from payment gateway — NO auth
export async function POST(request: Request) {
  try {
    let body: Record<string, unknown> = {};
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      body = (await request.json()) as Record<string, unknown>;
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const form = await request.formData();
      form.forEach((v, k) => {
        body[k] = typeof v === "string" ? v : String(v);
      });
    } else {
      // attempt JSON, fallback to text
      try {
        body = (await request.json()) as Record<string, unknown>;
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

    const updated = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        estado: parsed.status,
        transactionId: parsed.transactionId || payment.transactionId,
        detalles: JSON.stringify(parsed.details),
        fechaPago: parsed.status === "completado" ? new Date() : payment.fechaPago,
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
    console.error("Error procesando webhook:", error);
    return new Response(`Webhook error: ${(error as Error).message}`, {
      status: 400,
    });
  }
}
