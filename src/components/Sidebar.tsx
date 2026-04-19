"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { canAccessModule, type Module } from "@/lib/rbac";

interface PermissionsResponse {
  disabledModules: string[];
  can: Record<string, Record<string, boolean>>;
}

interface NavItem {
  name: string;
  href: string;
  module: Module;
  planModule?: string;
  icon: React.ReactNode;
}

const navigation: NavItem[] = [
  {
    name: "Panel Admin",
    href: "/dashboard/panel-admin",
    module: "tenant_admin_panel",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  },
  {
    name: "Dashboard",
    href: "/dashboard",
    module: "dashboard",
    planModule: "dashboard",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  },
  {
    name: "KYC Investigación",
    href: "/dashboard/kyc",
    module: "kyc_investigacion",
    planModule: "kyc_investigacion",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  },
  {
    name: "DDC",
    href: "/dashboard/ddc",
    module: "dd_personas",
    planModule: "dd_personas",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
  },
  {
    name: "Verificación Empresa",
    href: "/dashboard/kyb",
    module: "verificacion_empresa",
    planModule: "verificacion_empresa",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  },
  {
    name: "DD Empresas",
    href: "/dashboard/empresas",
    module: "dd_empresas",
    planModule: "dd_empresas",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
  },
  {
    name: "Matriz de Riesgo",
    href: "/dashboard/matriz-riesgo",
    module: "matriz_riesgo",
    planModule: "matriz_riesgo",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  },
  {
    name: "Monitoreo",
    href: "/dashboard/monitoreo",
    module: "dd_personas",
    planModule: "dd_personas",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  },
  {
    name: "Reportes UAF",
    href: "/dashboard/reportes-uaf",
    module: "reportes_uaf",
    planModule: "reportes_uaf",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  },
  {
    name: "Documentos",
    href: "/dashboard/documentos",
    module: "documentos",
    planModule: "documentos",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>,
  },
  {
    name: "Suscripcion",
    href: "/dashboard/suscripcion",
    module: "tenant_admin_panel",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>,
  },
  {
    name: "Usuarios",
    href: "/dashboard/usuarios",
    module: "user_management",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  },
  {
    name: "Roles",
    href: "/dashboard/roles",
    module: "user_management",
    icon: <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>,
  },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({ open, onClose, collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = (session?.user as { role?: string })?.role || "consultor";
  const [planModules, setPlanModules] = useState<string[] | null>(null);
  const [perms, setPerms] = useState<PermissionsResponse | null>(null);

  useEffect(() => {
    fetch("/api/profile/permissions")
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data === "object" && "can" in data) {
          setPerms(data as PermissionsResponse);
        }
      })
      .catch(() => setPerms(null));

    if (userRole === "super_admin") { setPlanModules(null); return; }
    fetch("/api/tenant/panel")
      .then((r) => r.json())
      .then((data) => {
        if (data?.tenant?.plan?.modulosActivos) {
          try {
            const modules = typeof data.tenant.plan.modulosActivos === "string"
              ? JSON.parse(data.tenant.plan.modulosActivos)
              : data.tenant.plan.modulosActivos;
            setPlanModules(modules);
          } catch { setPlanModules(null); }
        } else { setPlanModules(null); }
      })
      .catch(() => setPlanModules(null));
  }, [userRole]);

  const disabledSet = new Set(perms?.disabledModules ?? []);

  const visibleNav = navigation.filter((item) => {
    // Platform killswitch by super admin wins over everything
    if (disabledSet.has(item.module)) return false;
    // Role-based (fallback to sync check until perms load, then strictly use perms)
    if (perms) {
      if (!perms.can[item.module]?.ver) return false;
    } else {
      if (!canAccessModule(userRole, item.module)) return false;
    }
    if (planModules !== null && item.planModule) return planModules.includes(item.planModule);
    return true;
  });

  const sidebarWidth = collapsed ? "w-16" : "w-64";

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-white dark:bg-[#1a1a2e] border-r border-gray-200 dark:border-white/5 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto flex flex-col ${sidebarWidth} ${
          open ? "translate-x-0 w-64" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center h-16 border-b border-gray-200 dark:border-gold-900/30 overflow-hidden px-2 flex-shrink-0">
          {(!collapsed || open) ? (
            <>
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                <img
                  src="/images/logo-horizontal.png"
                  alt="ZD Legal Services"
                  className="h-12 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove("hidden");
                  }}
                />
                <span className="hidden text-gray-900 dark:text-white font-bold text-lg truncate">ZD Legal</span>
              </div>
              <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-900 dark:hover:text-white ml-1">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-center">
              <img src="/images/logo-icon.png" alt="ZD" className="h-8 w-8 object-contain" />
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto mt-3 px-2">
          {visibleNav.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                title={collapsed && !open ? item.name : undefined}
                className={`flex items-center gap-3 rounded-lg mb-1 transition relative group ${
                  collapsed && !open ? "px-0 py-2.5 justify-center" : "px-3 py-2.5"
                } ${
                  isActive
                    ? "bg-gold-500 text-white"
                    : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gold-600 dark:hover:text-gold-300"
                }`}
              >
                {item.icon}
                {(!collapsed || open) && (
                  <span className="text-sm font-medium truncate">{item.name}</span>
                )}
                {/* Tooltip when collapsed */}
                {collapsed && !open && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 dark:bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: collapse toggle + role */}
        <div className="flex-shrink-0 border-t border-gray-200 dark:border-gold-900/30">
          {(!collapsed || open) && (
            <div className="px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">Rol:</span>
                <span className="text-xs font-medium text-gold-600 dark:text-gold-400 capitalize truncate">
                  {userRole.replace(/_/g, " ")}
                </span>
              </div>
            </div>
          )}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex w-full items-center justify-center py-3 text-gray-400 hover:text-gold-600 dark:hover:text-gold-400 hover:bg-gray-100 dark:hover:bg-white/5 transition"
            title={collapsed ? "Expandir sidebar" : "Contraer sidebar"}
          >
            <svg
              className={`w-5 h-5 transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
