import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDisabledModules } from "@/lib/platform-modules";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const disabled = await getDisabledModules();
  const personasDisabled = disabled.has("dd_personas");
  const empresasDisabled = disabled.has("dd_empresas");
  if (personasDisabled && empresasDisabled) {
    return Response.json(
      { error: "Módulo deshabilitado por el administrador de la plataforma" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const tipo = searchParams.get("tipo");

  // Block specific tipo if its module is disabled
  if (tipo === "persona" && personasDisabled) {
    return Response.json({ error: "Módulo deshabilitado" }, { status: 403 });
  }
  if (tipo === "empresa" && empresasDisabled) {
    return Response.json({ error: "Módulo deshabilitado" }, { status: 403 });
  }

  // Build filter: honor tipo if given, otherwise exclude disabled types
  const typeFilter = tipo
    ? { tipo }
    : personasDisabled
    ? { tipo: "empresa" }
    : empresasDisabled
    ? { tipo: "persona" }
    : {};

  const dueDiligences = await prisma.dueDiligence.findMany({
    where: {
      tenantId,
      ...typeFilter,
    },
    include: { client: true, company: true, riskFactors: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(dueDiligences);
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const body = await request.json();

  // Load the DD first to know its tipo, then check the right module
  const existing = await prisma.dueDiligence.findFirst({
    where: { id: body.id, tenantId },
  });
  if (!existing) {
    return Response.json({ error: "No encontrado" }, { status: 404 });
  }

  const disabled = await getDisabledModules();
  const requiredModule = existing.tipo === "empresa" ? "dd_empresas" : "dd_personas";
  if (disabled.has(requiredModule)) {
    return Response.json(
      { error: "Módulo deshabilitado por el administrador de la plataforma" },
      { status: 403 }
    );
  }

  const dd = await prisma.dueDiligence.update({
    where: { id: body.id },
    data: {
      nivelRiesgo: body.nivelRiesgo,
      estado: body.estado,
      observaciones: body.observaciones,
    },
  });

  return Response.json(dd);
}
