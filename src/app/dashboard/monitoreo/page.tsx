"use client";

import { useEffect, useState } from "react";

interface Schedule {
  id: string;
  ddcRecordId: string;
  frecuencia: string;
  ultimoScreening: string | null;
  proximoScreening: string;
  activo: boolean;
  resultadoUltimo: string | null;
  ddcRecord: {
    id: string;
    nombre: string | null;
    cedula: string | null;
    nivelRiesgo: string;
  } | null;
}

function getStatusBadge(proximoScreening: string, activo: boolean) {
  if (!activo) return { label: "Inactivo", color: "bg-gray-100 text-gray-600" };
  const now = new Date();
  const proximo = new Date(proximoScreening);
  const diffDays = (proximo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays < 0) return { label: "Vencido", color: "bg-red-100 text-red-700" };
  if (diffDays <= 7) return { label: "Proximo a vencer", color: "bg-yellow-100 text-yellow-700" };
  return { label: "Al dia", color: "bg-green-100 text-green-700" };
}

function formatDate(d: string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("es-PA", { year: "numeric", month: "short", day: "numeric" });
}

export default function MonitoreoPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningId, setRunningId] = useState<string | null>(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  function fetchSchedules() {
    fetch("/api/monitoring")
      .then((r) => r.json())
      .then((data) => {
        setSchedules(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  async function runScreening(scheduleId: string) {
    setRunningId(scheduleId);
    try {
      const res = await fetch("/api/monitoring/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId }),
      });
      if (res.ok) {
        fetchSchedules();
      } else {
        const err = await res.json();
        alert(err.error || "Error ejecutando re-screening");
      }
    } catch {
      alert("Error de conexion");
    } finally {
      setRunningId(null);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monitoreo Continuo</h1>
          <p className="text-gray-500 mt-1">Re-screening programado de clientes</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <p className="text-gray-500">No hay schedules de monitoreo configurados</p>
          <p className="text-sm text-gray-400 mt-1">Se crean automaticamente al completar DDC reforzadas</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cliente</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cedula</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Frecuencia</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Ultimo Screening</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Proximo Screening</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Estado</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((s) => {
                  const status = getStatusBadge(s.proximoScreening, s.activo);
                  return (
                    <tr key={s.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {s.ddcRecord?.nombre || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {s.ddcRecord?.cedula || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 capitalize">
                        {s.frecuencia}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatDate(s.ultimoScreening)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatDate(s.proximoScreening)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => runScreening(s.id)}
                          disabled={runningId === s.id}
                          className="bg-gold-50 text-gold-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-100 transition disabled:opacity-50"
                        >
                          {runningId === s.id ? "Ejecutando..." : "Ejecutar Ahora"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
