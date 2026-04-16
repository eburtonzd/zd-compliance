"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getRiskColor, getEstadoColor, formatDate } from "@/lib/utils";

interface DD {
  id: string;
  tipo: string;
  nivelRiesgo: string;
  estado: string;
  createdAt: string;
  client: { nombre: string; cedula: string } | null;
}

export default function DebidaDiligenciaPage() {
  const [items, setItems] = useState<DD[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/due-diligence?tipo=persona")
      .then((res) => res.json())
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Debida Diligencia - Personas
          </h1>
          <p className="text-gray-500 mt-1">
            Gestión de debida diligencia para personas naturales
          </p>
        </div>
        <Link
          href="/dashboard/debida-diligencia/nueva"
          className="bg-gold-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gold-600 transition flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nueva DD
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <svg className="w-12 h-12 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500">No hay debidas diligencias registradas</p>
          <Link
            href="/dashboard/debida-diligencia/nueva"
            className="text-blue-600 font-medium mt-2 inline-block"
          >
            Crear la primera
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Nombre
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Cédula
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Nivel Riesgo
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Estado
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Fecha
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((dd) => (
                  <tr key={dd.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {dd.client?.nombre || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {dd.client?.cedula || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(dd.nivelRiesgo)}`}>
                        {dd.nivelRiesgo.charAt(0).toUpperCase() + dd.nivelRiesgo.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(dd.estado)}`}>
                        {dd.estado.replace("_", " ").charAt(0).toUpperCase() + dd.estado.replace("_", " ").slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(dd.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/debida-diligencia/${dd.id}`}
                        className="text-gold-600 hover:text-gold-800 text-sm font-medium"
                      >
                        Ver Detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
