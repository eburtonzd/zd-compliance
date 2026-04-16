import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  let settings = await prisma.platformSettings.findUnique({ where: { id: "global" } });
  if (!settings) {
    settings = await prisma.platformSettings.create({ data: { id: "global" } });
  }
  return Response.json(settings);
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "No autorizado" }, { status: 401 });
  if ((session.user as any).role !== "super_admin") return Response.json({ error: "Acceso denegado" }, { status: 403 });

  const body = await request.json();
  const settings = await prisma.platformSettings.upsert({
    where: { id: "global" },
    update: {
      registroRequiereAprobacion: body.registroRequiereAprobacion ?? undefined,
      registroModoCompleto: body.registroModoCompleto ?? undefined,
      metamapObligatorio: body.metamapObligatorio ?? undefined,
    },
    create: { id: "global", ...body },
  });
  return Response.json(settings);
}
