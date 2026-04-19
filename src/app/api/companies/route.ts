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

  const blocked = await requireModuleEnabled("dd_empresas");
  if (blocked) return blocked;

  const companies = await prisma.company.findMany({
    where: { tenantId },
    include: { dueDiligences: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(companies);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_empresas");
  if (blocked) return blocked;

  const body = await request.json();

  const company = await prisma.company.create({
    data: {
      nombre: body.nombre,
      ruc: body.ruc,
      tipoSociedad: body.tipoSociedad,
      representanteLegal: body.representanteLegal,
      direccion: body.direccion,
      telefono: body.telefono,
      email: body.email,
      actividad: body.actividad,
      fechaConstitucion: body.fechaConstitucion ? new Date(body.fechaConstitucion) : null,
      beneficiarioFinal: body.beneficiarioFinal,
      estructuraAccionaria: body.estructuraAccionaria,
      userId: session.user.id,
      tenantId,
    },
  });

  const dd = await prisma.dueDiligence.create({
    data: {
      tipo: "empresa",
      nivelRiesgo: "medio",
      estado: "pendiente",
      observaciones: body.observaciones,
      userId: session.user.id,
      companyId: company.id,
      tenantId,
    },
  });

  return Response.json({ company, dueDiligence: dd }, { status: 201 });
}
