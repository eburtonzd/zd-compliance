import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { TOGGLEABLE_MODULES } from "@/lib/rbac";
import { invalidateDisabledModulesCache } from "@/lib/platform-modules";

const TOGGLEABLE_CODES = new Set<string>(TOGGLEABLE_MODULES.map((m) => m.value));

type SessionExtras = { role?: string };

export async function GET() {
  let settings = await prisma.platformSettings.findUnique({ where: { id: "global" } });
  if (!settings) {
    settings = await prisma.platformSettings.create({ data: { id: "global" } });
  }
  return Response.json(settings);
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  if ((session.user as SessionExtras).role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const body = await request.json();

  // Normalize disabledModules if provided — only accept codes from TOGGLEABLE_MODULES.
  let disabledModulesJson: string | undefined;
  if (Array.isArray(body.disabledModules)) {
    const filtered = body.disabledModules.filter(
      (m: unknown) => typeof m === "string" && TOGGLEABLE_CODES.has(m)
    );
    disabledModulesJson = JSON.stringify(filtered);
  }

  const settings = await prisma.platformSettings.upsert({
    where: { id: "global" },
    update: {
      registroRequiereAprobacion: body.registroRequiereAprobacion ?? undefined,
      registroModoCompleto: body.registroModoCompleto ?? undefined,
      metamapObligatorio: body.metamapObligatorio ?? undefined,
      disabledModules: disabledModulesJson,
    },
    create: {
      id: "global",
      registroRequiereAprobacion: body.registroRequiereAprobacion ?? false,
      registroModoCompleto: body.registroModoCompleto ?? false,
      metamapObligatorio: body.metamapObligatorio ?? false,
      disabledModules: disabledModulesJson ?? "[]",
    },
  });

  // Invalidate in-memory cache so the change propagates immediately.
  if (disabledModulesJson !== undefined) {
    invalidateDisabledModulesCache();
  }

  return Response.json(settings);
}
