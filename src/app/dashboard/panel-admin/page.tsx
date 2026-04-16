"use client";

import { useEffect, useState } from "react";
import { formatDate } from "@/lib/utils";
import { getRoleLabel } from "@/lib/rbac";

interface PlanInfo {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  features: string;
  modulosActivos: string;
  recomendado: boolean;
}

interface TenantInfo {
  name: string;
  ruc: string;
  tipo: string;
  plan: PlanInfo | null;
  activo: boolean;
}

interface AvailablePlan {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  features: string[];
  recomendado: boolean;
}

interface Stats {
  totalUsuarios: number;
  totalClientes: number;
  totalEmpresas: number;
  totalDD: number;
  ddPendientes: number;
  ddCompletadas: number;
  ddAltoRiesgo: number;
  totalReportesUAF: number;
  reportesBorrador: number;
  reportesEnviados: number;
  totalVerificacionesKYC: number;
  kycVerified: number;
  kycPending: number;
  kycRejected: number;
  totalVerificacionesKYB: number;
  totalDocumentos: number;
  totalRolesCustom: number;
}

interface Usuario {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
  emailVerified: string | null;
}

interface AuditItem {
  tipo: string;
  detalle: string;
  estado: string;
  nivelRiesgo: string | null;
  usuario: string | null;
  fecha: string;
}

const roleBadge: Record<string, string> = {
  admin: "bg-gold-500 text-white",
  oficial_cumplimiento: "bg-blue-100 text-blue-800",
  enlace: "bg-purple-100 text-purple-800",
  consultor: "bg-green-100 text-green-800",
  auditor: "bg-gray-100 text-gray-800",
};

const estadoBadge: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-800",
  en_proceso: "bg-blue-100 text-blue-800",
  completada: "bg-green-100 text-green-800",
  rechazada: "bg-red-100 text-red-800",
  borrador: "bg-gray-100 text-gray-800",
  enviado: "bg-blue-100 text-blue-800",
  verified: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  rejected: "bg-red-100 text-red-800",
  reviewNeeded: "bg-orange-100 text-orange-800",
};

function UsageBar({ used, limit, label }: { used: number; limit: number; label: string }) {
  const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  const color = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-yellow-500" : "bg-gold-500";

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-gray-900">{used} / {limit}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div className={`h-2.5 rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function PanelAdminTenantPage() {
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [auditoria, setAuditoria] = useState<AuditItem[]>([]);
  const [planes, setPlanes] = useState<AvailablePlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [upgradeMsg, setUpgradeMsg] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/tenant/panel").then((r) => r.json()),
      fetch("/api/planes").then((r) => r.json()),
    ])
      .then(([panelData, planesData]) => {
        if (panelData && !panelData.error) {
          setTenant(panelData.tenant);
          setStats(panelData.stats);
          setUsuarios(panelData.usuarios || []);
          setAuditoria(panelData.auditoria || []);
        }
        if (Array.isArray(planesData)) {
          setPlanes(planesData);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleUpgrade = async (planId: string) => {
    setUpgradeMsg("");
    try {
      const res = await fetch("/api/tenant/panel", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      if (res.ok) {
        const data = await res.json();
        setTenant(data.tenant);
        setUpgradeMsg("Plan actualizado exitosamente.");
      }
    } catch {
      setUpgradeMsg("Error al cambiar el plan.");
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" /></div>;
  }

  if (!tenant || !stats) {
    return <div className="text-center py-12 text-gray-500">No se pudo cargar la informacion del tenant.</div>;
  }

  const currentPlanLimiteUsuarios = tenant.plan?.limiteUsuarios ?? 5;
  const currentPlanLimiteVerificaciones = tenant.plan?.limiteVerificaciones ?? 100;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Panel de Administracion</h1>
        <p className="text-gray-500 mt-1">Gestion y consumo de {tenant.name}</p>
      </div>

      {/* Tenant Info */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informacion del Tenant</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><span className="text-gray-500">Nombre:</span> <span className="font-medium text-gray-900 ml-1">{tenant.name}</span></div>
          <div><span className="text-gray-500">RUC:</span> <span className="font-medium text-gray-900 ml-1">{tenant.ruc}</span></div>
          <div><span className="text-gray-500">Tipo:</span> <span className="font-medium text-gray-900 ml-1 capitalize">{tenant.tipo}</span></div>
          <div><span className="text-gray-500">Estado:</span> <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-medium ${tenant.activo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{tenant.activo ? "Activo" : "Inactivo"}</span></div>
        </div>
      </div>

      {/* Plans - Dynamic Cards */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tu Plan</h3>
        <div className={`grid grid-cols-1 gap-6 ${planes.length === 1 ? "md:grid-cols-1 max-w-md" : planes.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {planes.map((p) => {
            const isCurrentPlan = tenant.plan?.id === p.id;
            const features = Array.isArray(p.features) ? p.features : [];

            return (
              <div
                key={p.id}
                className={`rounded-xl p-6 border-2 transition relative ${
                  isCurrentPlan ? "border-gold-400 bg-gold-50 shadow-lg" : "border-gray-200 bg-white"
                }`}
              >
                {p.recomendado && !isCurrentPlan && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                    RECOMENDADO
                  </span>
                )}
                {isCurrentPlan && (
                  <span className="bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-3 inline-block">
                    PLAN ACTUAL
                  </span>
                )}
                <h4 className="text-xl font-bold text-gray-900">{p.nombre}</h4>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  ${p.precio}<span className="text-sm font-normal text-gray-500">/mes</span>
                </p>
                <ul className="mt-4 space-y-2 text-sm text-gray-600">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                {isCurrentPlan ? (
                  <div className="mt-6 w-full bg-gold-100 text-gold-800 py-2 rounded-lg font-medium text-center text-sm">
                    Plan Activo
                  </div>
                ) : (
                  <button
                    onClick={() => handleUpgrade(p.id)}
                    className="mt-6 w-full bg-gold-500 text-white py-2 rounded-lg font-semibold hover:bg-gold-600 transition"
                  >
                    Cambiar a {p.nombre}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {upgradeMsg && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">{upgradeMsg}</div>
        )}
      </div>

      {/* Usage Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-md font-semibold text-gray-900 mb-4">Consumo de Recursos</h3>
          <div className="space-y-4">
            <UsageBar used={stats.totalUsuarios} limit={currentPlanLimiteUsuarios} label="Usuarios" />
            <UsageBar used={stats.totalVerificacionesKYC} limit={currentPlanLimiteVerificaciones} label="Verificaciones KYC" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-md font-semibold text-gray-900 mb-4">Verificaciones KYC</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">{stats.kycVerified}</p>
              <p className="text-xs text-gray-500">Verificadas</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">{stats.kycPending}</p>
              <p className="text-xs text-gray-500">Pendientes</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">{stats.kycRejected}</p>
              <p className="text-xs text-gray-500">Rechazadas</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {[
          { label: "Clientes", value: stats.totalClientes, color: "text-gold-600" },
          { label: "Empresas", value: stats.totalEmpresas, color: "text-gold-700" },
          { label: "DD Total", value: stats.totalDD, color: "text-blue-600" },
          { label: "DD Pendientes", value: stats.ddPendientes, color: "text-yellow-600" },
          { label: "Alto Riesgo", value: stats.ddAltoRiesgo, color: "text-red-600" },
          { label: "Documentos", value: stats.totalDocumentos, color: "text-gray-600" },
          { label: "Reportes UAF", value: stats.totalReportesUAF, color: "text-purple-600" },
          { label: "UAF Enviados", value: stats.reportesEnviados, color: "text-green-600" },
          { label: "UAF Borrador", value: stats.reportesBorrador, color: "text-gray-500" },
          { label: "Verif. KYC", value: stats.totalVerificacionesKYC, color: "text-gold-500" },
          { label: "Verif. KYB", value: stats.totalVerificacionesKYB, color: "text-indigo-600" },
          { label: "Roles Custom", value: stats.totalRolesCustom, color: "text-pink-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Users + Audit side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Usuarios del Tenant ({stats.totalUsuarios})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-2 font-semibold text-gray-600">Rol</th>
                  <th className="text-left px-4 py-2 font-semibold text-gray-600">Estado</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-2">
                      <p className="font-medium text-gray-900">{u.name || "-"}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleBadge[u.role] || "bg-gold-100 text-gold-800"}`}>
                        {getRoleLabel(u.role)}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.emailVerified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                        {u.emailVerified ? "Verificado" : "Pendiente"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Log */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Actividad Reciente</h3>
          </div>
          <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
            {auditoria.length === 0 ? (
              <div className="p-8 text-center text-gray-400">Sin actividad registrada</div>
            ) : (
              auditoria.map((item, i) => (
                <div key={i} className="px-4 py-3 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gold-600 bg-gold-50 px-2 py-0.5 rounded">{item.tipo}</span>
                      {item.nivelRiesgo && (
                        <span className={`text-xs px-1.5 py-0.5 rounded ${
                          item.nivelRiesgo === "alto" ? "bg-red-100 text-red-700" :
                          item.nivelRiesgo === "medio" ? "bg-yellow-100 text-yellow-700" :
                          "bg-green-100 text-green-700"
                        }`}>{item.nivelRiesgo}</span>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${estadoBadge[item.estado] || "bg-gray-100 text-gray-700"}`}>
                      {item.estado}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900 mt-1">{item.detalle}</p>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{item.usuario || "Sistema"}</span>
                    <span>{formatDate(item.fecha)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
