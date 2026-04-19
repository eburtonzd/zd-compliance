import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { unlink } from "fs/promises";
import { join } from "path";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("documentos");
  if (blocked) return blocked;

  const documents = await prisma.document.findMany({
    where: { tenantId },
    include: { client: true, dueDiligence: true, user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(documents);
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("documentos");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return Response.json({ error: "ID requerido" }, { status: 400 });
  }

  const doc = await prisma.document.findFirst({
    where: { id, tenantId },
  });

  if (!doc) {
    return Response.json({ error: "Documento no encontrado" }, { status: 404 });
  }

  try {
    const filepath = join(process.cwd(), "public", doc.url);
    await unlink(filepath);
  } catch {
    // File may already be deleted
  }

  await prisma.document.delete({ where: { id } });

  return Response.json({ success: true });
}
