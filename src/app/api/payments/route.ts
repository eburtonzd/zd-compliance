import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPaymentLink, type PagueloFacilConfig } from "@/lib/paguelofacil";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;
  const tenantId = user.tenantId as string | null;

  const { searchParams } = request.nextUrl;
  const estadoFilter = searchParams.get("estado");

  const where: Record<string, unknown> = {};
  if (role !== "super_admin") {
    if (!tenantId) {
      return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
    }
    where.tenantId = tenantId;
  }
  if (estadoFilter) {
    where.estado = estadoFilter;
  }

  const payments = await prisma.payment.findMany({
    where,
    include: {
      plan: true,
      paymentMethod: true,
      tenant: { select: { id: true, name: true, ruc: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const data = payments.map((p) => ({
    id: p.id,
    tenantId: p.tenantId,
    tenant: p.tenant,
    planId: p.planId,
    plan: p.plan
      ? { id: p.plan.id, nombre: p.plan.nombre, precio: p.plan.precio }
      : null,
    paymentMethodId: p.paymentMethodId,
    paymentMethod: p.paymentMethod
      ? {
          id: p.paymentMethod.id,
          codigo: p.paymentMethod.codigo,
          nombre: p.paymentMethod.nombre,
        }
      : null,
    monto: p.monto,
    moneda: p.moneda,
    estado: p.estado,
    transactionId: p.transactionId,
    referencia: p.referencia,
    detalles: p.detalles ? safeParse(p.detalles) : null,
    facturado: p.facturado,
    fechaPago: p.fechaPago,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  }));

  return Response.json(data);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const user = session.user as Record<string, unknown>;
  const role = user.role as string;
  const tenantId = user.tenantId as string | null;
  const userEmail = user.email as string;
  const userName = (user.name as string) || userEmail;

  // tenant admin role required
  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  if (!tenantId && role !== "super_admin") {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { planId, paymentMethodCodigo } = body;

    if (!planId || !paymentMethodCodigo) {
      return Response.json(
        { error: "Campos requeridos: planId, paymentMethodCodigo" },
        { status: 400 }
      );
    }

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      return Response.json({ error: "Plan no encontrado" }, { status: 404 });
    }

    const method = await prisma.paymentMethod.findUnique({
      where: { codigo: paymentMethodCodigo },
    });
    if (!method) {
      return Response.json(
        { error: "Método de pago no encontrado" },
        { status: 404 }
      );
    }
    if (!method.activo) {
      return Response.json(
        { error: "Método de pago no está activo" },
        { status: 400 }
      );
    }

    const effectiveTenantId = tenantId!;
    const tenant = await prisma.tenant.findUnique({
      where: { id: effectiveTenantId },
    });
    if (!tenant) {
      return Response.json({ error: "Tenant no encontrado" }, { status: 404 });
    }

    // Create the Payment record (estado="pendiente")
    const referencia = `PAY-${Date.now().toString(36).toUpperCase()}`;
    const payment = await prisma.payment.create({
      data: {
        tenantId: effectiveTenantId,
        planId: plan.id,
        paymentMethodId: method.id,
        monto: plan.precio,
        moneda: "USD",
        estado: "pendiente",
        referencia,
      },
    });

    const origin =
      request.nextUrl.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    if (method.codigo === "paguelofacil") {
      const cfg = (method.config ? safeParse(method.config) : null) as
        | Record<string, unknown>
        | null;
      if (!cfg || !cfg.cclw) {
        return Response.json(
          { error: "PagueloFacil no está configurado (falta CCLW)" },
          { status: 500 }
        );
      }
      const pfConfig: PagueloFacilConfig = {
        cclw: String(cfg.cclw),
        cclg: cfg.cclg ? String(cfg.cclg) : undefined,
        sandbox: cfg.sandbox !== false,
      };
      const { url, transactionId } = await createPaymentLink(pfConfig, {
        amount: plan.precio,
        description: `Plan ${plan.nombre} - ${tenant.name}`,
        reference: payment.id,
        customerName: userName,
        customerEmail: userEmail,
        successUrl: `${origin}/dashboard/pagos?success=1&ref=${payment.id}`,
        cancelUrl: `${origin}/dashboard/pagos?cancel=1&ref=${payment.id}`,
      });
      await prisma.payment.update({
        where: { id: payment.id },
        data: { transactionId },
      });
      return Response.json({
        paymentId: payment.id,
        redirectUrl: url,
      });
    }

    if (method.codigo === "manual") {
      return Response.json({
        paymentId: payment.id,
        message:
          "Coordinar pago manual con el equipo de administración. Se generó una referencia: " +
          referencia,
      });
    }

    // yappy / paypal: not implemented yet → return a pending message
    return Response.json({
      paymentId: payment.id,
      message: `Método ${method.nombre} aún no implementado. Contacte al administrador.`,
    });
  } catch (error) {
    console.error("Error iniciando pago:", error);
    return Response.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
