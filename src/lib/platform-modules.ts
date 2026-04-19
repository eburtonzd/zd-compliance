import { prisma } from "./prisma";
import type { Module } from "./rbac";

/**
 * Platform-level module killswitch. When a module is in the disabled set,
 * no tenant or role can use it — super admin override via /admin/configuracion.
 *
 * The set is cached in memory to avoid hitting the DB on every request.
 * TTL is short (30s) so toggles in the admin UI propagate quickly.
 */

const CACHE_TTL_MS = 30_000;

let cache: { disabled: Set<string>; expiresAt: number } | null = null;

export async function getDisabledModules(): Promise<Set<string>> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.disabled;

  try {
    const settings = await prisma.platformSettings.findUnique({
      where: { id: "global" },
    });
    const raw = settings?.disabledModules ?? "[]";
    const arr = JSON.parse(raw);
    const set = new Set<string>(Array.isArray(arr) ? arr : []);
    cache = { disabled: set, expiresAt: now + CACHE_TTL_MS };
    return set;
  } catch {
    const set = new Set<string>();
    cache = { disabled: set, expiresAt: now + CACHE_TTL_MS };
    return set;
  }
}

export async function isModuleDisabled(module: Module): Promise<boolean> {
  const disabled = await getDisabledModules();
  return disabled.has(module);
}

/**
 * Returns a 403 Response if the module is disabled, or null if enabled.
 * Use at the top of API route handlers:
 *   const blocked = await requireModuleEnabled("kyc_investigacion");
 *   if (blocked) return blocked;
 */
export async function requireModuleEnabled(module: Module): Promise<Response | null> {
  if (await isModuleDisabled(module)) {
    return Response.json(
      { error: "Módulo deshabilitado por el administrador de la plataforma" },
      { status: 403 }
    );
  }
  return null;
}

/** Invalidate the cache — call after an admin toggles modules. */
export function invalidateDisabledModulesCache() {
  cache = null;
}
