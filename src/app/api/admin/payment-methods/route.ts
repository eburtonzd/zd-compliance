import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const methods = await prisma.paymentMethod.findMany({
    orderBy: { orden: "asc" },
  });

  return Response.json(
    methods.map((m) => ({
      ...m,
      config: m.config ? safeParse(m.config) : null,
    }))
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as Record<string, unknown>).role as string;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { codigo, nombre, descripcion, config, orden } = body;

    if (!codigo || !nombre) {
      return Response.json(
        { error: "Campos requeridos: codigo, nombre" },
        { status: 400 }
      );
    }

    const method = await prisma.paymentMethod.create({
      data: {
        codigo,
        nombre,
        descripcion: descripcion || null,
        config: config ? JSON.stringify(config) : null,
        orden: orden != null ? Number(orden) : 0,
        activo: false,
      },
    });

    return Response.json(method, { status: 201 });
  } catch (error: unknown) {
    const err = error as { code?: string };
    if (err?.code === "P2002") {
      return Response.json(
        { error: "Ya existe un método con ese código" },
        { status: 409 }
      );
    }
    console.error("Error creando método de pago:", error);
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
