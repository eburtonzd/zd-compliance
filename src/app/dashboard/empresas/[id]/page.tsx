"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getRiskColor, getEstadoColor, formatDate } from "@/lib/utils";

interface DDEmpresa {
  id: string;
  nivelRiesgo: string;
  estado: string;
  observaciones: string | null;
  createdAt: string;
  user?: {
    name: string | null;
    email: string;
  };
  company: {
    nombre: string;
    ruc: string;
    tipoSociedad: string;
    representanteLegal: string;
    direccion: string;
    telefono: string;
    email: string | null;
    actividad: string;
    beneficiarioFinal: string | null;
    estructuraAccionaria: string | null;
  } | null;
}

export default function EmpresaDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [dd, setDD] = useState<DDEmpresa | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/due-diligence?tipo=empresa")
      .then((res) => res.json())
      .then((data: DDEmpresa[]) => {
        const arr = Array.isArray(data) ? data : [];
        setDD(arr.find((d) => d.id === id) || null);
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

  const downloadReport = () => {
    if (!dd) return;
    const content = `
REPORTE DE DEBIDA DILIGENCIA - EMPRESA
ZD Legal Services - Panamá
${"=".repeat(50)}

Fecha: ${formatDate(dd.createdAt)}
Estado: ${dd.estado}
Nivel de Riesgo: ${dd.nivelRiesgo}

DATOS DE LA EMPRESA
Nombre: ${dd.company?.nombre}
RUC: ${dd.company?.ruc}
Tipo de Sociedad: ${dd.company?.tipoSociedad}
Representante Legal: ${dd.company?.representanteLegal}
Actividad: ${dd.company?.actividad}
Dirección: ${dd.company?.direccion}
Teléfono: ${dd.company?.telefono}
Email: ${dd.company?.email || "N/A"}

ESTRUCTURA CORPORATIVA
Beneficiario Final: ${dd.company?.beneficiarioFinal || "N/A"}
Estructura Accionaria: ${dd.company?.estructuraAccionaria || "N/A"}

OBSERVACIONES
${dd.observaciones || "Sin observaciones"}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DD_Empresa_${dd.company?.ruc || dd.id}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  if (!dd) return <div className="text-center py-12 text-gray-500">No encontrado</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">DD: {dd.company?.nombre}</h1>
          <p className="text-gray-500">RUC: {dd.company?.ruc}</p>
          {dd.user?.name && (
            <p className="text-sm text-gold-600 mt-1">Creado por: {dd.user.name}</p>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={downloadReport} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition">Descargar</button>
          <button onClick={() => router.back()} className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50">Volver</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Estado</p>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(dd.estado)}`}>{dd.estado.replace("_", " ")}</span>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Nivel de Riesgo</p>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(dd.nivelRiesgo)}`}>{dd.nivelRiesgo}</span>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Tipo Sociedad</p>
          <span className="text-sm font-medium text-gray-900">{dd.company?.tipoSociedad}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-6">
        <p className="text-sm font-medium text-gray-700 mb-2">Cambiar Estado:</p>
        <div className="flex flex-wrap gap-2">
          {["pendiente", "en_proceso", "completada", "rechazada"].map((e) => (
            <button key={e} onClick={() => updateEstado(e)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${dd.estado === e ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
              {e.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos de la Empresa</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Nombre:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.nombre}</span></div>
          <div><span className="text-gray-500">RUC:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.ruc}</span></div>
          <div><span className="text-gray-500">Representante Legal:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.representanteLegal}</span></div>
          <div><span className="text-gray-500">Actividad:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.actividad}</span></div>
          <div><span className="text-gray-500">Teléfono:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.telefono}</span></div>
          <div><span className="text-gray-500">Email:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.email || "N/A"}</span></div>
          <div className="md:col-span-2"><span className="text-gray-500">Dirección:</span><span className="ml-2 text-gray-900 font-medium">{dd.company?.direccion}</span></div>
        </div>
      </div>

      {(dd.company?.beneficiarioFinal || dd.company?.estructuraAccionaria) && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Estructura Corporativa</h2>
          {dd.company?.beneficiarioFinal && (
            <div className="mb-3">
              <p className="text-sm text-gray-500 mb-1">Beneficiario Final:</p>
              <p className="text-gray-900">{dd.company.beneficiarioFinal}</p>
            </div>
          )}
          {dd.company?.estructuraAccionaria && (
            <div>
              <p className="text-sm text-gray-500 mb-1">Estructura Accionaria:</p>
              <p className="text-gray-900">{dd.company.estructuraAccionaria}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
