import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canPerform, type Action, type Module } from "@/lib/rbac";
import { getDisabledModules } from "@/lib/platform-modules";

type SessionExtras = { role?: string };

/**
 * Returns the effective permissions of the currently authenticated user,
 * combining base role + assigned custom role + platform-wide module killswitch.
 *
 * Shape:
 *   { role, customRoleId, customRoleName,
 *     disabledModules: string[],
 *     can: { module: { action: boolean, ... }, ... } }
 *
 * Modules in disabledModules have all their actions forced to false.
 */
const MODULES: Module[] = [
  "super_admin_panel",
  "tenant_admin_panel",
  "tenant_management",
  "user_management",
  "dashboard",
  "dd_personas",
  "dd_empresas",
  "verificacion_id",
  "verificacion_empresa",
  "kyc_investigacion",
  "matriz_riesgo",
  "reportes_uaf",
  "documentos",
];

const ACTIONS: Action[] = ["ver", "crear", "editar", "eliminar", "aprobar", "enviar"];

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const baseRole = (session.user as SessionExtras).role ?? "";

  const [user, disabledSet] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      include: { customRole: true },
    }),
    getDisabledModules(),
  ]);

  if (!user) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const customRolePermissions = user.customRole?.permissions ?? null;

  const can: Record<string, Record<string, boolean>> = {};
  for (const mod of MODULES) {
    can[mod] = {};
    const moduleDisabled = disabledSet.has(mod);
    for (const action of ACTIONS) {
      can[mod][action] = moduleDisabled
        ? false
        : canPerform(baseRole, customRolePermissions, mod, action);
    }
  }

  return Response.json({
    role: baseRole,
    customRoleId: user.customRoleId ?? null,
    customRoleName: user.customRole?.name ?? null,
    disabledModules: Array.from(disabledSet),
    can,
  });
}
