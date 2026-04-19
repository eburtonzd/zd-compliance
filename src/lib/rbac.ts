export type Role = "super_admin" | "admin" | "oficial_cumplimiento" | "enlace" | "consultor" | "auditor";

export type Module =
  | "super_admin_panel"
  | "tenant_admin_panel"
  | "tenant_management"
  | "user_management"
  | "dashboard"
  | "dd_personas"
  | "dd_empresas"
  | "verificacion_id"
  | "verificacion_empresa"
  | "kyc_investigacion"
  | "matriz_riesgo"
  | "reportes_uaf"
  | "documentos";

export type Action = "ver" | "crear" | "editar" | "eliminar" | "aprobar" | "enviar";

const PERMISSIONS: Record<Role, Record<Module, Action[]>> = {
  super_admin: {
    super_admin_panel: ["ver", "crear", "editar", "eliminar"],
    tenant_admin_panel: ["ver"],
    tenant_management: ["ver", "crear", "editar", "eliminar"],
    user_management: ["ver", "crear", "editar", "eliminar"],
    dashboard: ["ver"],
    dd_personas: ["ver", "crear", "editar", "eliminar", "aprobar"],
    dd_empresas: ["ver", "crear", "editar", "eliminar", "aprobar"],
    verificacion_id: ["ver", "crear"],
    verificacion_empresa: ["ver", "crear"],
    kyc_investigacion: ["ver", "crear"],
    matriz_riesgo: ["ver", "crear", "editar", "eliminar"],
    reportes_uaf: ["ver", "crear", "enviar"],
    documentos: ["ver", "crear", "eliminar"],
  },
  admin: {
    super_admin_panel: [],
    tenant_admin_panel: ["ver"],
    tenant_management: [],
    user_management: ["ver", "crear", "editar", "eliminar"],
    dashboard: ["ver"],
    dd_personas: ["ver", "crear", "editar", "eliminar", "aprobar"],
    dd_empresas: ["ver", "crear", "editar", "eliminar", "aprobar"],
    verificacion_id: ["ver", "crear"],
    verificacion_empresa: ["ver", "crear"],
    kyc_investigacion: ["ver", "crear"],
    matriz_riesgo: ["ver", "crear", "editar", "eliminar"],
    reportes_uaf: ["ver", "crear", "enviar"],
    documentos: ["ver", "crear", "eliminar"],
  },
  oficial_cumplimiento: {
    super_admin_panel: [],
    tenant_admin_panel: [],
    tenant_management: [],
    user_management: ["ver"],
    dashboard: ["ver"],
    dd_personas: ["ver", "crear", "editar", "aprobar"],
    dd_empresas: ["ver", "crear", "editar", "aprobar"],
    verificacion_id: ["ver", "crear"],
    verificacion_empresa: ["ver", "crear"],
    kyc_investigacion: ["ver", "crear"],
    matriz_riesgo: ["ver", "crear", "editar"],
    reportes_uaf: ["ver", "crear", "enviar"],
    documentos: ["ver", "crear"],
  },
  enlace: {
    super_admin_panel: [],
    tenant_admin_panel: [],
    tenant_management: [],
    user_management: ["ver"],
    dashboard: ["ver"],
    dd_personas: ["ver"],
    dd_empresas: ["ver"],
    verificacion_id: [],
    verificacion_empresa: [],
    kyc_investigacion: ["ver"],
    matriz_riesgo: ["ver"],
    reportes_uaf: ["ver", "crear", "enviar"],
    documentos: ["ver", "crear"],
  },
  consultor: {
    super_admin_panel: [],
    tenant_admin_panel: [],
    tenant_management: [],
    user_management: ["ver"],
    dashboard: ["ver"],
    dd_personas: ["ver", "crear", "editar"],
    dd_empresas: ["ver", "crear", "editar"],
    verificacion_id: ["ver", "crear"],
    verificacion_empresa: ["ver", "crear"],
    kyc_investigacion: ["ver", "crear"],
    matriz_riesgo: ["ver", "crear", "editar"],
    reportes_uaf: ["ver"],
    documentos: ["ver", "crear"],
  },
  auditor: {
    super_admin_panel: [],
    tenant_admin_panel: [],
    tenant_management: [],
    user_management: ["ver"],
    dashboard: ["ver"],
    dd_personas: ["ver"],
    dd_empresas: ["ver"],
    verificacion_id: ["ver"],
    verificacion_empresa: ["ver"],
    kyc_investigacion: ["ver"],
    matriz_riesgo: ["ver"],
    reportes_uaf: ["ver"],
    documentos: ["ver"],
  },
};

export function hasPermission(role: string, module: Module, action: Action): boolean {
  const rolePerms = PERMISSIONS[role as Role];
  if (!rolePerms) return false;
  return rolePerms[module]?.includes(action) || false;
}

export function canAccessModule(role: string, module: Module): boolean {
  const rolePerms = PERMISSIONS[role as Role];
  if (!rolePerms) return false;
  return (rolePerms[module]?.length || 0) > 0;
}

export function isSuperAdmin(role: string): boolean {
  return role === "super_admin";
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: "Super Administrador",
    admin: "Administrador",
    oficial_cumplimiento: "Oficial de Cumplimiento",
    enlace: "Enlace UAF",
    consultor: "Consultor",
    auditor: "Auditor",
  };
  return labels[role] || role;
}

export function hasCustomPermission(permissions: string, module: Module, action: Action): boolean {
  try {
    const perms = JSON.parse(permissions) as Record<string, string[]>;
    return perms[module]?.includes(action) || false;
  } catch {
    return false;
  }
}

/**
 * Checks if a user can perform an action on a module, considering both
 * their base role and their assigned custom role (if any).
 *
 * Rule: super_admin always passes. Base role `admin` also passes. Otherwise,
 * the custom role's permissions (if present) are consulted.
 */
export function canPerform(
  baseRole: string,
  customRolePermissions: string | null | undefined,
  module: Module,
  action: Action
): boolean {
  if (baseRole === "super_admin") return true;
  if (hasPermission(baseRole, module, action)) return true;
  if (customRolePermissions) {
    return hasCustomPermission(customRolePermissions, module, action);
  }
  return false;
}

export const ALL_ROLES: { value: Role; label: string }[] = [
  { value: "admin", label: "Administrador" },
  { value: "oficial_cumplimiento", label: "Oficial de Cumplimiento" },
  { value: "enlace", label: "Enlace UAF" },
  { value: "consultor", label: "Consultor" },
  { value: "auditor", label: "Auditor" },
];

/**
 * Business modules that the super admin can toggle on/off platform-wide.
 * Core modules (dashboard, admin panels, user/tenant management) are intentionally
 * excluded — disabling them would break the app.
 */
export const TOGGLEABLE_MODULES: { value: Module; label: string; description: string }[] = [
  { value: "dd_personas", label: "DDC Personas", description: "Debida diligencia de personas naturales (simplificada/estándar/reforzada)" },
  { value: "dd_empresas", label: "DDC Empresas", description: "Debida diligencia de personas jurídicas" },
  { value: "verificacion_id", label: "Verificación de Identidad", description: "KYC con MetaMap (cédula, selfie, facematch, watchlists)" },
  { value: "verificacion_empresa", label: "Verificación de Empresa", description: "KYB con MetaMap (documentos corporativos)" },
  { value: "kyc_investigacion", label: "KYC Investigación", description: "Búsqueda OFAC/PEP, riesgo geográfico, scoring" },
  { value: "matriz_riesgo", label: "Matriz de Riesgo", description: "Matrices sectoriales y factores de riesgo" },
  { value: "reportes_uaf", label: "Reportes UAF", description: "Generación de ROS/ROE para la UAF Panamá" },
  { value: "documentos", label: "Documentos", description: "Gestor de documentos y uploads" },
];
