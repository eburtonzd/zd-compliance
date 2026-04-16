"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getRiskColor, getEstadoColor, formatDate } from "@/lib/utils";
import Link from "next/link";

interface DDDetail {
  id: string;
  tipo: string;
  nivelRiesgo: string;
  estado: string;
  observaciones: string | null;
  createdAt: string;
  client: {
    id: string;
    nombre: string;
    cedula: string;
    nacionalidad: string;
    direccion: string;
    telefono: string;
    email: string | null;
    pep: boolean;
    origenFondos: string | null;
    ocupacion: string | null;
    cedulaFrontalUrl: string | null;
    cedulaReversoUrl: string | null;
  } | null;
  riskFactors: {
    id: string;
    factor: string;
    probabilidad: number;
    impacto: number;
    nivelRiesgo: string;
    mitigacion: string | null;
  }[];
  user?: {
    name: string | null;
    email: string;
  };
}

export default function DDDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [dd, setDD] = useState<DDDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/due-diligence?tipo=persona`)
      .then((res) => res.json())
      .then((data: DDDetail[]) => {
        const arr = Array.isArray(data) ? data : [];
        const found = arr.find((d) => d.id === id);
        setDD(found || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const updateEstado = async (estado: string) => {
    await fetch("/api/due-diligence", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, estado }),
    });
    setDD((prev) => (prev ? { ...prev, estado } : null));
  };

  const downloadPDF = () => {
    if (!dd) return;
    const content = `
REPORTE DE DEBIDA DILIGENCIA
ZD Legal Services - Panamá
${"=".repeat(50)}

Fecha: ${formatDate(dd.createdAt)}
Estado: ${dd.estado}
Nivel de Riesgo: ${dd.nivelRiesgo}

DATOS DEL CLIENTE
Nombre: ${dd.client?.nombre || "N/A"}
Cédula: ${dd.client?.cedula || "N/A"}
Nacionalidad: ${dd.client?.nacionalidad || "N/A"}
Dirección: ${dd.client?.direccion || "N/A"}
Teléfono: ${dd.client?.telefono || "N/A"}
Email: ${dd.client?.email || "N/A"}
PEP: ${dd.client?.pep ? "Sí" : "No"}
Ocupación: ${dd.client?.ocupacion || "N/A"}
Origen de Fondos: ${dd.client?.origenFondos || "N/A"}

OBSERVACIONES
${dd.observaciones || "Sin observaciones"}

FACTORES DE RIESGO
${dd.riskFactors.map((f) => `- ${f.factor}: Prob ${f.probabilidad} x Imp ${f.impacto} = ${f.nivelRiesgo}`).join("\n") || "Sin factores registrados"}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DD_${dd.client?.cedula || dd.id}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  if (!dd) return <div className="text-center py-12 text-gray-500">No encontrado</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            DD: {dd.client?.nombre}
          </h1>
          <p className="text-gray-500">Cédula: {dd.client?.cedula}</p>
          {dd.user?.name && (
            <p className="text-sm text-gold-600 mt-1">Creado por: {dd.user.name}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadPDF}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Descargar
          </button>
          <button onClick={() => router.back()} className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">
            Volver
          </button>
        </div>
      </div>

      {/* Estado y Riesgo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Estado</p>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(dd.estado)}`}>
            {dd.estado.replace("_", " ")}
          </span>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Nivel de Riesgo</p>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(dd.nivelRiesgo)}`}>
            {dd.nivelRiesgo}
          </span>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">PEP</p>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${dd.client?.pep ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
            {dd.client?.pep ? "Sí" : "No"}
          </span>
        </div>
      </div>

      {/* Acciones de Estado */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <p className="text-sm font-medium text-gray-700 mb-2">Cambiar Estado:</p>
        <div className="flex flex-wrap gap-2">
          {["pendiente", "en_proceso", "completada", "rechazada"].map((e) => (
            <button
              key={e}
              onClick={() => updateEstado(e)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                dd.estado === e
                  ? "bg-gold-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {e.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Datos del Cliente */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos del Cliente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Nombre:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.nombre}</span>
          </div>
          <div>
            <span className="text-gray-500">Cédula:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.cedula}</span>
          </div>
          <div>
            <span className="text-gray-500">Nacionalidad:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.nacionalidad}</span>
          </div>
          <div>
            <span className="text-gray-500">Ocupación:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.ocupacion || "N/A"}</span>
          </div>
          <div>
            <span className="text-gray-500">Teléfono:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.telefono}</span>
          </div>
          <div>
            <span className="text-gray-500">Email:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.email || "N/A"}</span>
          </div>
          <div className="md:col-span-2">
            <span className="text-gray-500">Dirección:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.direccion}</span>
          </div>
          <div>
            <span className="text-gray-500">Origen de Fondos:</span>
            <span className="ml-2 text-gray-900 font-medium">{dd.client?.origenFondos || "N/A"}</span>
          </div>
        </div>
      </div>

      {/* Fotos de Cédula */}
      {(dd.client?.cedulaFrontalUrl || dd.client?.cedulaReversoUrl) && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Fotos de Cédula</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dd.client.cedulaFrontalUrl && (
              <div>
                <p className="text-sm text-gray-500 mb-2">Frente</p>
                <img src={dd.client.cedulaFrontalUrl} alt="Cédula Frente" className="rounded-lg max-h-64 w-auto" />
              </div>
            )}
            {dd.client.cedulaReversoUrl && (
              <div>
                <p className="text-sm text-gray-500 mb-2">Reverso</p>
                <img src={dd.client.cedulaReversoUrl} alt="Cédula Reverso" className="rounded-lg max-h-64 w-auto" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Observaciones */}
      {dd.observaciones && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Observaciones</h2>
          <p className="text-gray-700">{dd.observaciones}</p>
        </div>
      )}
    </div>
  );
}
