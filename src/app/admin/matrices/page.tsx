"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface MatrixItem {
  id: string;
  sector: string;
  sectorLabel: string;
  descripcion: string;
  factores: any[];
  activo: boolean;
  createdAt: string;
}

export default function MatricesPage() {
  const [matrices, setMatrices] = useState<MatrixItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteMsg, setDeleteMsg] = useState("");

  useEffect(() => {
    fetchMatrices();
  }, []);

  function fetchMatrices() {
    setLoading(true);
    fetch("/api/admin/matrices")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setMatrices(data);
      })
      .catch(() => setMatrices([]))
      .finally(() => setLoading(false));
  }

  async function handleDelete(matrix: MatrixItem) {
    if (!confirm(`Eliminar la matriz "${matrix.sectorLabel}"?`)) return;
    setDeleteMsg("");
    try {
      const res = await fetch(`/api/admin/matrices/${matrix.id}`, { method: "DELETE" });
      if (res.ok) {
        fetchMatrices();
        setDeleteMsg(`Matriz "${matrix.sectorLabel}" eliminada.`);
      } else {
        const data = await res.json();
        setDeleteMsg(data.error || "Error al eliminar");
      }
    } catch {
      setDeleteMsg("Error al eliminar la matriz.");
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
        <h2 className="text-2xl font-bold text-gray-800">Matrices de Riesgo</h2>
        <Link
          href="/admin/matrices/nuevo"
          className="bg-gold-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm"
        >
          Nueva Matriz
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sector</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Label</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Factores</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Activo</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {matrices.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-600">{m.sector}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{m.sectorLabel}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gold-100 text-gold-800">
                      {m.factores.length} factores
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    {m.activo ? (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Activo</span>
                    ) : (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Inactivo</span>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Link
                        href={`/admin/matrices/${m.id}`}
                        className="text-gold-600 hover:text-gold-700 font-medium text-xs"
                      >
                        Editar
                      </Link>
                      <button
                        onClick={() => handleDelete(m)}
                        className="text-red-600 hover:text-red-700 text-xs font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {matrices.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    No hay matrices de riesgo creadas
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
