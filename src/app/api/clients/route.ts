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

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const clients = await prisma.client.findMany({
    where: { tenantId },
    include: { dueDiligences: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(clients);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const body = await request.json();

  const client = await prisma.client.create({
    data: {
      nombre: body.nombre,
      cedula: body.cedula,
      nacionalidad: body.nacionalidad,
      direccion: body.direccion,
      telefono: body.telefono,
      email: body.email,
      pep: body.pep || false,
      origenFondos: body.origenFondos,
      ocupacion: body.ocupacion,
      cedulaFrontalUrl: body.cedulaFrontalUrl,
      cedulaReversoUrl: body.cedulaReversoUrl,
      userId: session.user.id,
      tenantId,
    },
  });

  // Create due diligence record
  const dd = await prisma.dueDiligence.create({
    data: {
      tipo: "persona",
      nivelRiesgo: body.pep ? "alto" : "bajo",
      estado: "pendiente",
      observaciones: body.observaciones,
      userId: session.user.id,
      clientId: client.id,
      tenantId,
    },
  });

  return Response.json({ client, dueDiligence: dd }, { status: 201 });
}
