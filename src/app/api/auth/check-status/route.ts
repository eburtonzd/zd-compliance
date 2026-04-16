import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        mustChangePassword: true,
        emailVerified: true,
      },
    });

    if (!user) {
      return Response.json({ error: "Usuario no encontrado" }, { status: 404 });
    }

    return Response.json({
      mustChangePassword: user.mustChangePassword,
      emailVerified: !!user.emailVerified,
    });
  } catch (error) {
    console.error("Check status error:", error);
    return Response.json({ error: "Error interno" }, { status: 500 });
  }
}
