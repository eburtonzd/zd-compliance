"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDate, getDDCTipoColor, getDDCEstadoColor } from "@/lib/utils";

interface RecentDDC {
  id: string;
  nombre: string | null;
  tipo: string;
  estado: string;
  nivelRiesgo: string;
  createdAt: string;
}

interface Notification {
  id: string;
  titulo: string;
  mensaje: string;
  createdAt: string;
}

interface Stats {
  totalClients: number;
  totalCompanies: number;
  totalDD: number;
  pendingDD: number;
  totalReports: number;
  highRiskCount: number;
  ddcTotal: number;
  ddcSimplificada: number;
  ddcEstandar: number;
  ddcReforzada: number;
  ddcBorradores: number;
  ddcPendientesAprobacion: number;
  ddcCompletadas: number;
  totalDocuments: number;
  totalVerifications: number;
  recentDDC: RecentDDC[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [alerts, setAlerts] = useState<Notification[]>([]);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) setStats(data);
      })
      .catch(() => {});

    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAlerts(data.filter((n: Notification & { leida: boolean }) => !n.leida).slice(0, 5));
        }
      })
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  const statCards = [
    { title: "DDC Total", value: stats.ddcTotal, icon: "clipboard", href: "/dashboard/ddc", color: "bg-gold-500" },
    { title: "DDC Pendientes", value: stats.ddcPendientesAprobacion, icon: "clock", href: "/dashboard/ddc", color: "bg-amber-500" },
    { title: "DDC Alto Riesgo", value: stats.highRiskCount, icon: "alert", href: "/dashboard/matriz-riesgo", color: "bg-red-500" },
    { title: "Verificaciones", value: stats.totalVerifications, icon: "shield", href: "/dashboard/ddc", color: "bg-gold-600" },
    { title: "Reportes UAF", value: stats.totalReports, icon: "file", href: "/dashboard/reportes-uaf", color: "bg-gold-700" },
    { title: "Documentos", value: stats.totalDocuments, icon: "doc", href: "/dashboard/documentos", color: "bg-gold-400" },
  ];

  const ddcTipoMax = Math.max(stats.ddcSimplificada, stats.ddcEstandar, stats.ddcReforzada, 1);
  const ddcEstadoTotal = Math.max(stats.ddcCompletadas + stats.ddcPendientesAprobacion + stats.ddcBorradores, 1);

  return (
    <div>
      {/* Welcome Banner */}
      <div className="mb-8 bg-gradient-to-r from-gold-500 to-gold-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">
          Bienvenido, {session?.user?.name || "Usuario"}
        </h1>
        <p className="text-gold-100 mt-1">
          Resumen de su plataforma de compliance
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <span className="text-white font-bold text-lg">{card.value}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* DDC por Tipo */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">DDC por Tipo</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Simplificada</span>
                <span className="font-semibold text-gray-900">{stats.ddcSimplificada}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-blue-500 h-3 rounded-full transition-all" style={{ width: `${(stats.ddcSimplificada / ddcTipoMax) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Estandar</span>
                <span className="font-semibold text-gray-900">{stats.ddcEstandar}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-gold-500 h-3 rounded-full transition-all" style={{ width: `${(stats.ddcEstandar / ddcTipoMax) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Reforzada</span>
                <span className="font-semibold text-gray-900">{stats.ddcReforzada}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3">
                <div className="bg-red-500 h-3 rounded-full transition-all" style={{ width: `${(stats.ddcReforzada / ddcTipoMax) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* DDC por Estado */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">DDC por Estado</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-32 h-32 transform -rotate-90">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9155" fill="none"
                  stroke="#22c55e" strokeWidth="3"
                  strokeDasharray={`${(stats.ddcCompletadas / ddcEstadoTotal) * 100} ${100 - (stats.ddcCompletadas / ddcEstadoTotal) * 100}`}
                  strokeDashoffset="0"
                />
                <circle
                  cx="18" cy="18" r="15.9155" fill="none"
                  stroke="#f59e0b" strokeWidth="3"
                  strokeDasharray={`${(stats.ddcPendientesAprobacion / ddcEstadoTotal) * 100} ${100 - (stats.ddcPendientesAprobacion / ddcEstadoTotal) * 100}`}
                  strokeDashoffset={`${-((stats.ddcCompletadas / ddcEstadoTotal) * 100)}`}
                />
                <circle
                  cx="18" cy="18" r="15.9155" fill="none"
                  stroke="#9ca3af" strokeWidth="3"
                  strokeDasharray={`${(stats.ddcBorradores / ddcEstadoTotal) * 100} ${100 - (stats.ddcBorradores / ddcEstadoTotal) * 100}`}
                  strokeDashoffset={`${-((stats.ddcCompletadas + stats.ddcPendientesAprobacion) / ddcEstadoTotal * 100)}`}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{stats.ddcTotal}</span>
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-sm text-gray-600">Completadas</span>
                <span className="ml-auto font-semibold text-gray-900">{stats.ddcCompletadas}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-sm text-gray-600">Pendientes</span>
                <span className="ml-auto font-semibold text-gray-900">{stats.ddcPendientesAprobacion}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-gray-400" />
                <span className="text-sm text-gray-600">Borradores</span>
                <span className="ml-auto font-semibold text-gray-900">{stats.ddcBorradores}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ultimas 5 DDC */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ultimas DDC</h3>
          {stats.recentDDC.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Sin registros de DDC</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 pb-2">Nombre</th>
                    <th className="text-left text-xs font-semibold text-gray-500 pb-2">Tipo</th>
                    <th className="text-left text-xs font-semibold text-gray-500 pb-2">Estado</th>
                    <th className="text-left text-xs font-semibold text-gray-500 pb-2">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentDDC.map((ddc) => (
                    <tr key={ddc.id} className="border-b border-gray-50">
                      <td className="py-2.5 text-sm font-medium text-gray-900">
                        <Link href={`/dashboard/ddc/${ddc.id}`} className="hover:text-gold-600 transition">
                          {ddc.nombre || "-"}
                        </Link>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getDDCTipoColor(ddc.tipo)}`}>
                          {ddc.tipo.charAt(0).toUpperCase() + ddc.tipo.slice(1)}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getDDCEstadoColor(ddc.estado)}`}>
                          {ddc.estado.replace(/_/g, " ").charAt(0).toUpperCase() + ddc.estado.replace(/_/g, " ").slice(1)}
                        </span>
                      </td>
                      <td className="py-2.5 text-xs text-gray-500">{formatDate(ddc.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Alertas + Quick Actions */}
        <div className="space-y-6">
          {/* Alertas Recientes */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas Recientes</h3>
            {alerts.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">Sin alertas pendientes</p>
            ) : (
              <div className="space-y-3">
                {alerts.map((a) => (
                  <div key={a.id} className="flex items-start gap-2 text-sm">
                    <span className="mt-1 w-2 h-2 bg-gold-500 rounded-full flex-shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900">{a.titulo}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">{a.mensaje}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Accesos Rapidos */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Accesos Rapidos</h3>
            <div className="space-y-2">
              <Link href="/dashboard/ddc/nueva" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gold-50 transition text-gold-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-medium">Nueva DDC</span>
              </Link>
              <Link href="/dashboard/empresas/nueva" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gold-50 transition text-gold-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-medium">Nueva DD Empresa</span>
              </Link>
              <Link href="/dashboard/reportes-uaf/nuevo" className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gold-50 transition text-gold-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-sm font-medium">Nuevo Reporte UAF</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
