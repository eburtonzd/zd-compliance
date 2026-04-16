import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getPagueloFacilConfig, chargeAndTokenize } from "@/lib/paguelofacil";
import { sendInvoiceEmail } from "@/lib/invoice";
import type { NextRequest } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;
  const tenantId = user.tenantId as string | null;

  if (role !== "super_admin" && !tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const where: Record<string, unknown> = {};
  if (role !== "super_admin") {
    where.tenantId = tenantId;
  }

  const subscription = await prisma.subscription.findFirst({
    where,
    include: {
      plan: true,
      paymentMethod: { select: { id: true, codigo: true, nombre: true } },
    },
  });

  if (!subscription) {
    return Response.json(null);
  }

  // Strip sensitive fields
  const { cardToken, cardCodOper, ...safeSubscription } = subscription;
  return Response.json(safeSubscription);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;
  const tenantId = user.tenantId as string | null;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId && role !== "super_admin") {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { planId, cardNumber, expMonth, expYear, cvv, firstName, lastName, email, phone } = body;

    if (!planId || !cardNumber || !expMonth || !expYear || !cvv || !firstName || !lastName || !email || !phone) {
      return Response.json({ error: "Todos los campos son requeridos" }, { status: 400 });
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || !plan.activo) {
      return Response.json({ error: "Plan no encontrado o inactivo" }, { status: 404 });
    }

    const effectiveTenantId = tenantId!;
    const tenant = await prisma.tenant.findUnique({ where: { id: effectiveTenantId } });
    if (!tenant) {
      return Response.json({ error: "Tenant no encontrado" }, { status: 404 });
    }

    // Check if already subscribed
    const existing = await prisma.subscription.findUnique({ where: { tenantId: effectiveTenantId } });
    if (existing && existing.estado === "activa") {
      return Response.json({ error: "Ya existe una suscripcion activa" }, { status: 400 });
    }

    // Get PagueloFacil config
    const pfConfig = await getPagueloFacilConfig();
    if (!pfConfig) {
      return Response.json({ error: "PagueloFacil no esta configurado" }, { status: 500 });
    }

    // Charge and tokenize
    const result = await chargeAndTokenize(pfConfig, {
      amount: plan.precio,
      email,
      phone,
      concept: `Suscripcion ${plan.nombre}`,
      description: `Suscripcion mensual - ${plan.nombre} - ${tenant.name}`,
      cardNumber,
      expMonth,
      expYear,
      cvv,
      firstName,
      lastName,
    });

    if (!result.success) {
      return Response.json({ error: result.error || "Error procesando el pago" }, { status: 400 });
    }

    // Get payment method record
    const paymentMethod = await prisma.paymentMethod.findUnique({ where: { codigo: "paguelofacil" } });

    // Calculate billing day (capped at 28) and next charge date
    const now = new Date();
    const diaFacturacion = Math.min(now.getDate(), 28);
    const proximoCobro = new Date(now);
    proximoCobro.setMonth(proximoCobro.getMonth() + 1);
    proximoCobro.setDate(diaFacturacion);

    // Detect card type from first digit
    const cardTypeDetected = result.cardType || (cardNumber.startsWith("4") ? "VISA" : cardNumber.startsWith("5") ? "MASTERCARD" : "OTRO");

    // Create or update subscription
    const subscription = existing
      ? await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            planId: plan.id,
            estado: "activa",
            cardToken: result.cardToken || null,
            cardCodOper: result.codOper || null,
            cardDisplayNum: result.displayNum || `****${cardNumber.slice(-4)}`,
            cardType: cardTypeDetected,
            cardHolderName: `${firstName} ${lastName}`,
            paymentMethodId: paymentMethod?.id || null,
            diaFacturacion,
            proximoCobro,
            ultimoCobro: now,
            intentosFallidos: 0,
          },
          include: { plan: true },
        })
      : await prisma.subscription.create({
          data: {
            tenantId: effectiveTenantId,
            planId: plan.id,
            estado: "activa",
            cardToken: result.cardToken || null,
            cardCodOper: result.codOper || null,
            cardDisplayNum: result.displayNum || `****${cardNumber.slice(-4)}`,
            cardType: cardTypeDetected,
            cardHolderName: `${firstName} ${lastName}`,
            paymentMethodId: paymentMethod?.id || null,
            diaFacturacion,
            proximoCobro,
            ultimoCobro: now,
            intentosFallidos: 0,
          },
          include: { plan: true },
        });

    // Update tenant plan
    await prisma.tenant.update({
      where: { id: effectiveTenantId },
      data: { planId: plan.id },
    });

    // Create payment record
    const referencia = `SUB-${Date.now().toString(36).toUpperCase()}`;
    await prisma.payment.create({
      data: {
        tenantId: effectiveTenantId,
        planId: plan.id,
        paymentMethodId: paymentMethod?.id || null,
        monto: plan.precio,
        moneda: "USD",
        estado: "completado",
        transactionId: result.transactionId || null,
        referencia,
        fechaPago: now,
        facturado: true,
      },
    });

    // Send invoice email (fire and forget)
    sendInvoiceEmail({
      email,
      tenantName: tenant.name,
      planName: plan.nombre,
      amount: plan.precio,
      paymentDate: now,
      reference: referencia,
      cardLast4: (result.displayNum || "").replace(/\*/g, "") || cardNumber.slice(-4),
      nextPaymentDate: proximoCobro,
    }).catch(() => {});

    // Audit log
    await logAudit({
      action: "create",
      module: "subscriptions",
      userId: session.user.id,
      tenantId: effectiveTenantId,
      details: JSON.stringify({
        planId: plan.id,
        planNombre: plan.nombre,
        monto: plan.precio,
        referencia,
        cardType: cardTypeDetected,
        displayNum: subscription.cardDisplayNum,
      }),
    });

    // Return safe subscription (no cardToken/cardCodOper)
    const { cardToken, cardCodOper, ...safeSubscription } = subscription;
    return Response.json(safeSubscription);
  } catch (error) {
    console.error("Error creating subscription:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;
  const tenantId = user.tenantId as string | null;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId && role !== "super_admin") {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { tenantId: tenantId! },
    });

    if (!subscription) {
      return Response.json({ error: "No hay suscripcion activa" }, { status: 404 });
    }

    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { estado: "cancelada" },
    });

    await logAudit({
      action: "update",
      module: "subscriptions",
      userId: session.user.id,
      tenantId: tenantId!,
      details: JSON.stringify({ action: "cancel_subscription", subscriptionId: subscription.id }),
    });

    return Response.json({ message: "Suscripcion cancelada exitosamente" });
  } catch (error) {
    console.error("Error cancelling subscription:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
