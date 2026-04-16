import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getPagueloFacilConfig, chargeRecurrent } from "@/lib/paguelofacil";
import { sendInvoiceEmail } from "@/lib/invoice";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;

  // Only super_admin can trigger charges
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { subscriptionId, all } = body;

    const pfConfig = await getPagueloFacilConfig();
    if (!pfConfig) {
      return Response.json({ error: "PagueloFacil no esta configurado" }, { status: 500 });
    }

    let subscriptions;

    if (all) {
      // Get all active subscriptions due for charge
      const now = new Date();
      subscriptions = await prisma.subscription.findMany({
        where: {
          estado: "activa",
          proximoCobro: { lte: now },
          cardCodOper: { not: null },
        },
        include: {
          plan: true,
          tenant: { select: { id: true, name: true, email: true } },
        },
      });
    } else if (subscriptionId) {
      const sub = await prisma.subscription.findUnique({
        where: { id: subscriptionId },
        include: {
          plan: true,
          tenant: { select: { id: true, name: true, email: true } },
        },
      });
      subscriptions = sub ? [sub] : [];
    } else {
      return Response.json({ error: "Se requiere subscriptionId o all: true" }, { status: 400 });
    }

    if (subscriptions.length === 0) {
      return Response.json({ message: "No hay suscripciones pendientes de cobro", results: [] });
    }

    const results = [];

    for (const sub of subscriptions) {
      if (!sub.cardCodOper) {
        results.push({ subscriptionId: sub.id, success: false, error: "Sin codOper guardado" });
        continue;
      }

      const chargeResult = await chargeRecurrent(pfConfig, {
        codOper: sub.cardCodOper,
        amount: sub.plan.precio,
        description: `Suscripcion mensual - ${sub.plan.nombre} - ${sub.tenant.name}`,
      });

      if (chargeResult.success) {
        // Calculate next charge date
        const now = new Date();
        const proximoCobro = new Date(now);
        proximoCobro.setMonth(proximoCobro.getMonth() + 1);
        proximoCobro.setDate(sub.diaFacturacion);

        // Update subscription
        await prisma.subscription.update({
          where: { id: sub.id },
          data: {
            ultimoCobro: now,
            proximoCobro,
            intentosFallidos: 0,
            ultimoIntento: now,
          },
        });

        // Create payment record
        const referencia = `REC-${Date.now().toString(36).toUpperCase()}`;
        await prisma.payment.create({
          data: {
            tenantId: sub.tenantId,
            planId: sub.planId,
            paymentMethodId: sub.paymentMethodId,
            monto: sub.plan.precio,
            moneda: "USD",
            estado: "completado",
            transactionId: chargeResult.transactionId || null,
            referencia,
            fechaPago: now,
            facturado: true,
          },
        });

        // Send invoice email
        if (sub.tenant.email) {
          sendInvoiceEmail({
            email: sub.tenant.email,
            tenantName: sub.tenant.name,
            planName: sub.plan.nombre,
            amount: sub.plan.precio,
            paymentDate: now,
            reference: referencia,
            cardLast4: (sub.cardDisplayNum || "").replace(/\*/g, ""),
            nextPaymentDate: proximoCobro,
          }).catch(() => {});
        }

        // Audit log
        await logAudit({
          action: "create",
          module: "subscriptions",
          userId: session.user.id,
          tenantId: sub.tenantId,
          details: JSON.stringify({
            type: "recurrent_charge",
            monto: sub.plan.precio,
            referencia,
            transactionId: chargeResult.transactionId,
          }),
        });

        results.push({ subscriptionId: sub.id, success: true, referencia });
      } else {
        // Failed charge
        const now = new Date();
        const newFailCount = sub.intentosFallidos + 1;

        const updateData: Record<string, unknown> = {
          intentosFallidos: newFailCount,
          ultimoIntento: now,
        };

        // If 3+ failures, cancel subscription
        if (newFailCount >= 3) {
          updateData.estado = "cancelada";
          // Remove tenant plan
          await prisma.tenant.update({
            where: { id: sub.tenantId },
            data: { planId: null },
          });
        }

        await prisma.subscription.update({
          where: { id: sub.id },
          data: updateData,
        });

        // Create notification for tenant admin
        const tenantAdmins = await prisma.user.findMany({
          where: { tenantId: sub.tenantId, role: "admin" },
          select: { id: true },
        });

        for (const admin of tenantAdmins) {
          await prisma.notification.create({
            data: {
              tipo: "sistema",
              titulo: newFailCount >= 3
                ? "Suscripcion cancelada por fallos de pago"
                : `Fallo en cobro recurrente (intento ${newFailCount}/3)`,
              mensaje: newFailCount >= 3
                ? `Su suscripcion ha sido cancelada despues de ${newFailCount} intentos fallidos de cobro. Por favor actualice su metodo de pago.`
                : `El cobro recurrente de $${sub.plan.precio.toFixed(2)} ha fallado. Se reintentara automaticamente. Error: ${chargeResult.error}`,
              userId: admin.id,
              tenantId: sub.tenantId,
            },
          });
        }

        // Audit log
        await logAudit({
          action: "update",
          module: "subscriptions",
          userId: session.user.id,
          tenantId: sub.tenantId,
          details: JSON.stringify({
            type: "recurrent_charge_failed",
            intentosFallidos: newFailCount,
            cancelada: newFailCount >= 3,
            error: chargeResult.error,
          }),
        });

        results.push({
          subscriptionId: sub.id,
          success: false,
          error: chargeResult.error,
          intentosFallidos: newFailCount,
          cancelada: newFailCount >= 3,
        });
      }
    }

    return Response.json({ message: `Procesadas ${results.length} suscripciones`, results });
  } catch (error) {
    console.error("Error processing recurring charges:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
