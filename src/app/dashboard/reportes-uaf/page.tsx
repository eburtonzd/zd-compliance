"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDate, formatCurrency } from "@/lib/utils";

interface Report {
  id: string;
  tipo: string;
  descripcion: string;
  montoOperacion: number;
  moneda: string;
  fechaOperacion: string;
  estado: string;
  nombreCliente: string | null;
  tipoOperacion: string | null;
  createdAt: string;
}

export default function ReportesUAFPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = () => {
    fetch("/api/uaf-reports")
      .then((r) => r.json())
      .then((data) => { setReports(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchReports(); }, []);

  const updateEstado = async (id: string, estado: string) => {
    await fetch("/api/uaf-reports", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, estado }),
    });
    fetchReports();
  };

  const downloadReport = (report: Report) => {
    const content = `
REPORTE DE OPERACIÓN ${report.tipo === "ROS" ? "SOSPECHOSA (ROS)" : "EN EFECTIVO (ROE)"}
Unidad de Análisis Financiero (UAF) - Panamá
ZD Legal Services
${"=".repeat(60)}

Fecha del Reporte: ${formatDate(report.createdAt)}
Estado: ${report.estado}
Tipo: ${report.tipo}

DATOS DE LA OPERACIÓN
Nombre del Cliente: ${report.nombreCliente || "N/A"}
Tipo de Operación: ${report.tipoOperacion || "N/A"}
Monto: ${formatCurrency(report.montoOperacion, report.moneda)}
Fecha de la Operación: ${formatDate(report.fechaOperacion)}

DESCRIPCIÓN
${report.descripcion}

${"=".repeat(60)}
Este reporte ha sido generado conforme a la Ley 23 de 2015
y el Decreto Ejecutivo 363 de 2015 de la República de Panamá.
Sujeto obligado: ZD Legal Services
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.tipo}_${report.id.slice(0, 8)}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const estadoColors: Record<string, string> = {
    borrador: "bg-gray-100 text-gray-800",
    enviado: "bg-blue-100 text-blue-800",
    archivado: "bg-green-100 text-green-800",
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reportes UAF</h1>
          <p className="text-gray-500 mt-1">Reportería a la Unidad de Análisis Financiero de Panamá</p>
        </div>
        <Link href="/dashboard/reportes-uaf/nuevo" className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 transition flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Reporte
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Total Reportes</p>
          <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">ROS</p>
          <p className="text-2xl font-bold text-orange-600">{reports.filter((r) => r.tipo === "ROS").length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">ROE</p>
          <p className="text-2xl font-bold text-blue-600">{reports.filter((r) => r.tipo === "ROE").length}</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <p className="text-gray-500">No hay reportes UAF</p>
          <Link href="/dashboard/reportes-uaf/nuevo" className="text-purple-600 font-medium mt-2 inline-block">Crear el primero</Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Tipo</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cliente</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Monto</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Fecha Op.</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Estado</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${r.tipo === "ROS" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}`}>{r.tipo}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{r.nombreCliente || "-"}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(r.montoOperacion, r.moneda)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(r.fechaOperacion)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColors[r.estado] || "bg-gray-100"}`}>{r.estado}</span>
                    </td>
                    <td className="px-4 py-3 flex gap-2">
                      <button onClick={() => downloadReport(r)} className="text-green-600 hover:text-green-800 text-sm font-medium">Descargar</button>
                      {r.estado === "borrador" && (
                        <button onClick={() => updateEstado(r.id, "enviado")} className="text-gold-600 hover:text-gold-800 text-sm font-medium">Enviar</button>
                      )}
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
