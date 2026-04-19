import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/ddc/[id]/history">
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

  // Verify the DDC record belongs to this tenant
  const record = await prisma.dDCRecord.findFirst({
    where: { id, tenantId },
    select: { id: true },
  });

  if (!record) {
    return Response.json({ error: "Registro no encontrado" }, { status: 404 });
  }

  const logs = await prisma.dDCChangeLog.findMany({
    where: { ddcRecordId: id },
    orderBy: { createdAt: "desc" },
  });

  // Get user names
  const userIds = [...new Set(logs.map((l) => l.userId))];
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, name: true, email: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u]));

  const result = logs.map((l) => ({
    ...l,
    user: userMap.get(l.userId) || null,
  }));

  return Response.json(result);
}
