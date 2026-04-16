"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface PlanItem {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  modulosActivos: string[];
  recomendado: boolean;
  activo: boolean;
  tenants: number;
  orden: number;
}

export default function PlanesPage() {
  const [planes, setPlanes] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteMsg, setDeleteMsg] = useState("");

  useEffect(() => {
    fetchPlanes();
  }, []);

  function fetchPlanes() {
    setLoading(true);
    fetch("/api/admin/planes")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setPlanes(data);
      })
      .catch(() => setPlanes([]))
      .finally(() => setLoading(false));
  }

  async function handleDelete(plan: PlanItem) {
    if (plan.tenants > 0) {
      setDeleteMsg(`No se puede eliminar "${plan.nombre}": ${plan.tenants} tenant(s) lo usan.`);
      return;
    }
    if (!confirm(`Eliminar el plan "${plan.nombre}"?`)) return;
    setDeleteMsg("");
    try {
      const res = await fetch(`/api/admin/planes/${plan.id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPlanes();
        setDeleteMsg(`Plan "${plan.nombre}" eliminado.`);
      } else {
        const data = await res.json();
        setDeleteMsg(data.error || "Error al eliminar");
      }
    } catch {
      setDeleteMsg("Error al eliminar el plan.");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Planes</h2>
        <Link
          href="/admin/planes/nuevo"
          className="bg-gold-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm"
        >
          Nuevo Plan
        </Link>
      </div>

      {deleteMsg && (
        <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
          {deleteMsg}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Lim. Usuarios</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Lim. Verificaciones</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Modulos</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Recomendado</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Activo</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Tenants</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {planes.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{p.nombre}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-right text-gray-800 font-medium">${p.precio.toFixed(2)}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">{p.limiteUsuarios}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">{p.limiteVerificaciones}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gold-100 text-gold-800">
                      {p.modulosActivos.length} modulos
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    {p.recomendado ? (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gold-500 text-white">Si</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-500">No</span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    {p.activo ? (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Activo</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Inactivo</span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600 font-medium">{p.tenants}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/planes/${p.id}`}
                        className="text-gold-600 hover:text-gold-700 font-medium text-xs"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(p)}
                        disabled={p.tenants > 0}
                        className={`text-xs font-medium ${
                          p.tenants > 0
                            ? "text-gray-300 cursor-not-allowed"
                            : "text-red-600 hover:text-red-700"
                        }`}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {planes.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                    No hay planes creados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
