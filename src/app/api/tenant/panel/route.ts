import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const tenantId = (session.user as Record<string, unknown>).tenantId as string;
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  // Tenant info with plan relation
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    include: { plan: true },
  });
  if (!tenant) {
    return Response.json({ error: "Tenant no encontrado" }, { status: 404 });
  }

  // Stats
  const [
    totalUsuarios,
    totalClientes,
    totalEmpresas,
    totalDD,
    ddPendientes,
    ddCompletadas,
    ddAltoRiesgo,
    totalReportesUAF,
    reportesBorrador,
    reportesEnviados,
    totalVerificacionesKYC,
    kycVerified,
    kycPending,
    kycRejected,
    totalVerificacionesKYB,
    totalDocumentos,
    totalRolesCustom,
  ] = await Promise.all([
    prisma.user.count({ where: { tenantId } }),
    prisma.client.count({ where: { tenantId } }),
    prisma.company.count({ where: { tenantId } }),
    prisma.dueDiligence.count({ where: { tenantId } }),
    prisma.dueDiligence.count({ where: { tenantId, estado: "pendiente" } }),
    prisma.dueDiligence.count({ where: { tenantId, estado: "completada" } }),
    prisma.dueDiligence.count({ where: { tenantId, nivelRiesgo: "alto" } }),
    prisma.uAFReport.count({ where: { tenantId } }),
    prisma.uAFReport.count({ where: { tenantId, estado: "borrador" } }),
    prisma.uAFReport.count({ where: { tenantId, estado: "enviado" } }),
    prisma.metaMapVerification.count({ where: { tenantId } }),
    prisma.metaMapVerification.count({ where: { tenantId, status: "verified" } }),
    prisma.metaMapVerification.count({ where: { tenantId, status: "pending" } }),
    prisma.metaMapVerification.count({ where: { tenantId, status: "rejected" } }),
    prisma.metaMapBusinessVerification.count({ where: { tenantId } }),
    prisma.document.count({ where: { tenantId } }),
    prisma.customRole.count({ where: { tenantId } }),
  ]);

  // Recent activity (last 20 actions)
  const recentDD = await prisma.dueDiligence.findMany({
    where: { tenantId },
    include: { user: { select: { name: true } }, client: { select: { nombre: true } }, company: { select: { nombre: true } } },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });

  const recentReports = await prisma.uAFReport.findMany({
    where: { tenantId },
    include: { user: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
    take: 5,
  });

  const recentVerifications = await prisma.metaMapVerification.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" },
    take: 5,
  });

  // Users list
  const usuarios = await prisma.user.findMany({
    where: { tenantId },
    select: { id: true, name: true, email: true, role: true, createdAt: true, emailVerified: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({
    tenant: {
      id: tenant.id,
      name: tenant.name,
      ruc: tenant.ruc,
      tipo: tenant.tipo,
      plan: tenant.plan
        ? {
            id: tenant.plan.id,
            nombre: tenant.plan.nombre,
            precio: tenant.plan.precio,
            limiteUsuarios: tenant.plan.limiteUsuarios,
            limiteVerificaciones: tenant.plan.limiteVerificaciones,
            features: tenant.plan.features,
            modulosActivos: tenant.plan.modulosActivos,
            recomendado: tenant.plan.recomendado,
          }
        : null,
      activo: tenant.activo,
    },
    stats: {
      totalUsuarios,
      totalClientes,
      totalEmpresas,
      totalDD,
      ddPendientes,
      ddCompletadas,
      ddAltoRiesgo,
      totalReportesUAF,
      reportesBorrador,
      reportesEnviados,
      totalVerificacionesKYC,
      kycVerified,
      kycPending,
      kycRejected,
      totalVerificacionesKYB,
      totalDocumentos,
      totalRolesCustom,
    },
    usuarios,
    auditoria: [
      ...recentDD.map((dd) => ({
        tipo: "Debida Diligencia",
        detalle: dd.client?.nombre || dd.company?.nombre || dd.tipo,
        estado: dd.estado,
        nivelRiesgo: dd.nivelRiesgo,
        usuario: dd.user?.name,
        fecha: dd.updatedAt,
      })),
      ...recentReports.map((r) => ({
        tipo: `Reporte UAF (${r.tipo})`,
        detalle: r.nombreCliente || r.descripcion.slice(0, 50),
        estado: r.estado,
        nivelRiesgo: null,
        usuario: r.user?.name,
        fecha: r.updatedAt,
      })),
      ...recentVerifications.map((v) => ({
        tipo: "Verificación KYC",
        detalle: v.documentType || "Verificación",
        estado: v.status,
        nivelRiesgo: null,
        usuario: null,
        fecha: v.updatedAt,
      })),
    ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()).slice(0, 20),
  });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const role = (session.user as Record<string, unknown>).role as string;
  const tenantId = (session.user as Record<string, unknown>).tenantId as string;

  if (role !== "admin" && role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const body = await request.json();
  const { planId } = body;

  if (!planId) {
    return Response.json({ error: "planId es requerido" }, { status: 400 });
  }

  // Look up the plan
  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) {
    return Response.json({ error: "Plan no encontrado" }, { status: 404 });
  }

  const updated = await prisma.tenant.update({
    where: { id: tenantId },
    data: { planId: plan.id },
    include: { plan: true },
  });

  return Response.json({
    tenant: {
      id: updated.id,
      name: updated.name,
      ruc: updated.ruc,
      tipo: updated.tipo,
      plan: updated.plan
        ? {
            id: updated.plan.id,
            nombre: updated.plan.nombre,
            precio: updated.plan.precio,
            limiteUsuarios: updated.plan.limiteUsuarios,
            limiteVerificaciones: updated.plan.limiteVerificaciones,
            features: updated.plan.features,
            modulosActivos: updated.plan.modulosActivos,
            recomendado: updated.plan.recomendado,
          }
        : null,
      activo: updated.activo,
    },
  });
}
