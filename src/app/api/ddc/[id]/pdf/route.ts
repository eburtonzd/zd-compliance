import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]/pdf">
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  const { id } = await ctx.params;

  const record = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
    include: { user: { select: { name: true, email: true } } },
  });

  if (!record) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  return Response.json(record);
}
