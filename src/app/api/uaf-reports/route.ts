import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("reportes_uaf");
  if (blocked) return blocked;

  const reports = await prisma.uAFReport.findMany({
    where: { tenantId },
    include: { dueDiligence: { include: { client: true, company: true } }, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(reports);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("reportes_uaf");
  if (blocked) return blocked;

  const body = await request.json();

  const report = await prisma.uAFReport.create({
    data: {
      tipo: body.tipo,
      descripcion: body.descripcion,
      montoOperacion: parseFloat(body.montoOperacion),
      moneda: body.moneda || "USD",
      fechaOperacion: new Date(body.fechaOperacion),
      estado: "borrador",
      nombreCliente: body.nombreCliente,
      cedulaCliente: body.cedulaCliente,
      tipoOperacion: body.tipoOperacion,
      userId: session.user.id,
      dueDiligenceId: body.dueDiligenceId || null,
      tenantId,
    },
  });

  return Response.json(report, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("reportes_uaf");
  if (blocked) return blocked;

  const body = await request.json();

  const report = await prisma.uAFReport.findFirst({
    where: { id: body.id, tenantId },
  });
  if (!report) return Response.json({ error: "No encontrado" }, { status: 404 });

  const updated = await prisma.uAFReport.update({
    where: { id: body.id },
    data: { estado: body.estado },
  });

  return Response.json(updated);
}
