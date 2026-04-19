import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import { validateFile } from "@/lib/validation";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("documentos");
  if (blocked) return blocked;

  const formData = await request.formData();
  const file = formData.get("file") as File;
  const tipo = (formData.get("tipo") as string) || "documento";
  const clientId = formData.get("clientId") as string | null;
  const dueDiligenceId = formData.get("dueDiligenceId") as string | null;

  if (!file) {
    return Response.json({ error: "Archivo requerido" }, { status: 400 });
  }

  const validation = validateFile(file);
  if (!validation.valid) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const filename = `${uuidv4()}.${ext}`;
  const uploadDir = join(process.cwd(), "public", "uploads");

  await mkdir(uploadDir, { recursive: true });
  const filepath = join(uploadDir, filename);
  await writeFile(filepath, buffer);

  const url = `/uploads/${filename}`;

  const document = await prisma.document.create({
    data: {
      nombre: file.name,
      tipo,
      url,
      tamano: file.size,
      userId: session.user.id,
      clientId: clientId || null,
      dueDiligenceId: dueDiligenceId || null,
      tenantId,
    },
  });

  return Response.json({ document, url }, { status: 201 });
}
