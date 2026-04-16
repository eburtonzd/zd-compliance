"use client";

import { useState } from "react";
import { formatDate } from "@/lib/utils";

interface OFACMatch {
  name: string;
  type: string;
  program: string;
  score: number;
  sdnId: string;
  remarks?: string;
  aliases?: string[];
}

interface KYCResult {
  id: string;
  fecha: string;
  nombre: string;
  cedula: string;
  nacionalidad: string;
  ofac: {
    found: boolean;
    matches: OFACMatch[];
    searchedName: string;
    searchDate: string;
  };
  pep: {
    isPep: boolean;
    riskLevel: string;
    details: string;
    cargo?: string;
  };
  geographicRisk: {
    riskLevel: string;
    factors: string[];
    details: string;
  };
  actividadRiesgo: {
    isHighRisk: boolean;
    actividad: string;
    details: string;
  };
  riskScore: number;
  riskLevel: string;
  riskFactors: { factor: string; peso: number; descripcion: string }[];
  recomendacion: string;
  requiereEDD: boolean;
  requiereROS: boolean;
}

function getRiskBadge(level: string) {
  const styles: Record<string, string> = {
    bajo: "bg-green-100 text-green-800 border-green-300",
    medio: "bg-yellow-100 text-yellow-800 border-yellow-300",
    alto: "bg-red-100 text-red-800 border-red-300",
    critico: "bg-red-600 text-white border-red-700",
    ninguno: "bg-gray-100 text-gray-600 border-gray-300",
  };
  return styles[level] || styles.bajo;
}

function getRiskBarColor(score: number) {
  if (score >= 50) return "bg-red-600";
  if (score >= 30) return "bg-red-500";
  if (score >= 15) return "bg-yellow-500";
  return "bg-green-500";
}

export default function KYCPage() {
  const [form, setForm] = useState({
    nombre: "",
    cedula: "",
    nacionalidad: "Panameña",
    ocupacion: "",
    pep: false,
    direccion: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<KYCResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        setError("Error al realizar la investigación. Intente de nuevo.");
        return;
      }

      const data = await res.json();
      setResult(data);
    } catch {
      setError("Error de conexión. Verifique su conexión a internet.");
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!result) return;

    const divider = "=".repeat(70);
    const subDivider = "-".repeat(70);

    const report = `
${divider}
    REPORTE DE INVESTIGACIÓN KYC - DEBIDA DILIGENCIA REFORZADA
                    ZD Legal Services - Panamá
${divider}

ID Investigación: ${result.id}
Fecha: ${formatDate(result.fecha)}
Conforme a: Ley 23 de 2015, Decreto Ejecutivo 363 de 2015

${divider}
1. DATOS DEL INVESTIGADO
${subDivider}
Nombre Completo:    ${result.nombre}
Cédula/Pasaporte:   ${result.cedula}
Nacionalidad:       ${result.nacionalidad}

${divider}
2. RESULTADO DE LA INVESTIGACIÓN
${subDivider}

SCORE DE RIESGO: ${result.riskScore}/100 - ${result.riskLevel.toUpperCase()}
${result.requiereEDD ? ">>> SE REQUIERE DEBIDA DILIGENCIA REFORZADA (EDD) <<<" : ""}
${result.requiereROS ? ">>> SE REQUIERE PRESENTAR ROS A LA UAF <<<" : ""}

${divider}
3. VERIFICACIÓN LISTA OFAC/SDN
${subDivider}
Resultado: ${result.ofac.found ? "*** COINCIDENCIA ENCONTRADA ***" : "SIN COINCIDENCIAS"}
Nombre Buscado: ${result.ofac.searchedName}
Fecha de Búsqueda: ${formatDate(result.ofac.searchDate)}
${result.ofac.found ? `
Coincidencias encontradas:
${result.ofac.matches.map((m, i) => `
  ${i + 1}. Nombre: ${m.name}
     Tipo: ${m.type}
     Programa: ${m.program}
     Coincidencia: ${m.score}%
     ID SDN: ${m.sdnId}
     ${m.remarks ? `Observaciones: ${m.remarks}` : ""}
     ${m.aliases?.length ? `Alias: ${m.aliases.join(", ")}` : ""}
`).join("")}` : "No se encontraron coincidencias en la lista SDN del Departamento del Tesoro de los Estados Unidos (OFAC)."}

${divider}
4. VERIFICACIÓN PEP (Persona Expuesta Políticamente)
${subDivider}
Resultado: ${result.pep.isPep ? "ES PEP" : "NO ES PEP"}
Nivel de Riesgo PEP: ${result.pep.riskLevel.toUpperCase()}
${result.pep.cargo ? `Cargo: ${result.pep.cargo}` : ""}
Detalle: ${result.pep.details}

${divider}
5. RIESGO GEOGRÁFICO
${subDivider}
Nivel: ${result.geographicRisk.riskLevel.toUpperCase()}
Factores Identificados:
${result.geographicRisk.factors.map((f) => `  - ${f}`).join("\n")}
Análisis: ${result.geographicRisk.details}

${divider}
6. RIESGO POR ACTIVIDAD ECONÓMICA
${subDivider}
Actividad de Alto Riesgo: ${result.actividadRiesgo.isHighRisk ? "SÍ" : "NO"}
Detalle: ${result.actividadRiesgo.details}

${divider}
7. FACTORES DE RIESGO IDENTIFICADOS
${subDivider}
${result.riskFactors.map((f) => `
Factor: ${f.factor}
Peso: ${f.peso}/40
Descripción: ${f.descripcion}
`).join(subDivider + "\n")}

${divider}
8. RECOMENDACIÓN
${subDivider}
${result.recomendacion}

${result.requiereEDD ? `
ACCIONES REQUERIDAS:
  [${result.requiereEDD ? "X" : " "}] Debida Diligencia Reforzada (EDD)
  [${result.requiereROS ? "X" : " "}] Presentar ROS ante la UAF
  [X] Documentar origen de fondos
  [X] Aprobación del Oficial de Cumplimiento
  [X] Monitoreo transaccional continuo
` : `
ACCIONES ESTÁNDAR:
  [X] Mantener documentación actualizada
  [X] Revisión periódica del perfil
  [X] Monitoreo estándar de operaciones
`}

${divider}
9. BASES LEGALES
${subDivider}
- Ley 23 de 27 de abril de 2015 (Prevención de Blanqueo de Capitales)
- Decreto Ejecutivo No. 363 de 2015 (Reglamento de la Ley 23)
- Acuerdo No. 10-2015 de la UAF (Lineamientos para sujetos obligados)
- Resolución No. 3-2019 de la Superintendencia de Bancos
- Executive Order 13224 (OFAC/SDN List)

${divider}
DECLARACIÓN DE CUMPLIMIENTO

Este reporte ha sido generado por la plataforma de compliance de
ZD Legal Services conforme a la normativa vigente de la República
de Panamá en materia de prevención de blanqueo de capitales y
financiamiento del terrorismo.

Oficial de Cumplimiento: _____________________________

Firma: _____________________________

Fecha: ${formatDate(new Date().toISOString())}

${divider}
    `.trim();

    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `KYC_${result.cedula}_${result.id}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Investigación KYC Completa
        </h1>
        <p className="text-gray-500 mt-1">
          Ingrese los datos del sujeto para ejecutar la investigación automática:
          OFAC, PEP, riesgo geográfico y más
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Datos del Sujeto a Investigar
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Completo *
            </label>
            <input
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
              placeholder="Nombre y apellidos"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cédula / Pasaporte *
            </label>
            <input
              value={form.cedula}
              onChange={(e) => setForm({ ...form, cedula: e.target.value })}
              required
              placeholder="8-123-4567"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nacionalidad *
            </label>
            <input
              value={form.nacionalidad}
              onChange={(e) =>
                setForm({ ...form, nacionalidad: e.target.value })
              }
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ocupación / Actividad
            </label>
            <input
              value={form.ocupacion}
              onChange={(e) => setForm({ ...form, ocupacion: e.target.value })}
              placeholder="Actividad económica"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Dirección
            </label>
            <input
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              placeholder="Ciudad, país"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Declarado como PEP
            </label>
            <select
              value={form.pep ? "true" : "false"}
              onChange={(e) =>
                setForm({ ...form, pep: e.target.value === "true" })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900"
            >
              <option value="false">No</option>
              <option value="true">Sí</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-gold-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gold-600 transition disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="w-5 h-5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Investigando...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                Iniciar Investigación KYC
              </>
            )}
          </button>
        </div>
      </form>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Risk Score Header */}
          <div
            className={`rounded-xl p-6 shadow-sm border-2 ${
              result.riskLevel === "critico"
                ? "bg-red-50 border-red-400"
                : result.riskLevel === "alto"
                  ? "bg-red-50 border-red-300"
                  : result.riskLevel === "medio"
                    ? "bg-yellow-50 border-yellow-300"
                    : "bg-green-50 border-green-300"
            }`}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-xl font-bold text-gray-900">
                    Resultado: {result.nombre}
                  </h2>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold border ${getRiskBadge(result.riskLevel)}`}
                  >
                    {result.riskLevel.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  ID: {result.id} | Cédula: {result.cedula} | Fecha:{" "}
                  {formatDate(result.fecha)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={downloadReport}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-green-700 transition flex items-center gap-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Descargar Reporte
                </button>
              </div>
            </div>

            {/* Risk Score Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">
                  Score de Riesgo
                </span>
                <span className="font-bold text-gray-900">
                  {result.riskScore}/100
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className={`h-4 rounded-full transition-all duration-1000 ${getRiskBarColor(result.riskScore)}`}
                  style={{ width: `${Math.max(result.riskScore, 3)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Bajo (0-14)</span>
                <span>Medio (15-29)</span>
                <span>Alto (30-49)</span>
                <span>Crítico (50+)</span>
              </div>
            </div>

            {/* Alerts */}
            {(result.requiereEDD || result.requiereROS) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {result.requiereEDD && (
                  <span className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-bold animate-pulse">
                    REQUIERE EDD (Debida Diligencia Reforzada)
                  </span>
                )}
                {result.requiereROS && (
                  <span className="bg-red-800 text-white px-3 py-1 rounded-lg text-sm font-bold animate-pulse">
                    REQUIERE ROS (Reporte a UAF)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* OFAC Results */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${result.ofac.found ? "bg-red-100" : "bg-green-100"}`}
              >
                {result.ofac.found ? (
                  <svg
                    className="w-6 h-6 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Lista OFAC / SDN
                </h3>
                <p className="text-sm text-gray-500">
                  Departamento del Tesoro de los Estados Unidos
                </p>
              </div>
              <span
                className={`ml-auto px-3 py-1 rounded-full text-sm font-bold ${result.ofac.found ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
              >
                {result.ofac.found ? "COINCIDENCIA" : "SIN COINCIDENCIA"}
              </span>
            </div>

            {result.ofac.found && result.ofac.matches.length > 0 ? (
              <div className="space-y-3">
                {result.ofac.matches.map((match, i) => (
                  <div
                    key={i}
                    className="bg-red-50 border border-red-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-red-900">
                          {match.name}
                        </p>
                        <p className="text-sm text-red-700">
                          Tipo: {match.type} | Programa: {match.program}
                        </p>
                        {match.sdnId && (
                          <p className="text-sm text-red-600">
                            SDN ID: {match.sdnId}
                          </p>
                        )}
                        {match.remarks && (
                          <p className="text-sm text-red-600 mt-1">
                            {match.remarks}
                          </p>
                        )}
                      </div>
                      <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-bold">
                        {match.score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 text-sm">
                No se encontraron coincidencias en la lista SDN de OFAC. Se
                buscó: &quot;{result.ofac.searchedName}&quot;
              </p>
            )}
          </div>

          {/* PEP Results */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${result.pep.isPep ? "bg-orange-100" : "bg-green-100"}`}
              >
                <svg
                  className={`w-6 h-6 ${result.pep.isPep ? "text-orange-600" : "text-green-600"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Verificación PEP
                </h3>
                <p className="text-sm text-gray-500">
                  Persona Expuesta Políticamente
                </p>
              </div>
              <span
                className={`ml-auto px-3 py-1 rounded-full text-sm font-bold ${getRiskBadge(result.pep.riskLevel)}`}
              >
                {result.pep.isPep ? "ES PEP" : "NO ES PEP"}
              </span>
            </div>
            <p className="text-gray-600 text-sm">{result.pep.details}</p>
          </div>

          {/* Geographic Risk */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  result.geographicRisk.riskLevel === "alto"
                    ? "bg-red-100"
                    : result.geographicRisk.riskLevel === "medio"
                      ? "bg-yellow-100"
                      : "bg-green-100"
                }`}
              >
                <svg
                  className={`w-6 h-6 ${
                    result.geographicRisk.riskLevel === "alto"
                      ? "text-red-600"
                      : result.geographicRisk.riskLevel === "medio"
                        ? "text-yellow-600"
                        : "text-green-600"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Riesgo Geográfico
                </h3>
                <p className="text-sm text-gray-500">
                  Análisis GAFI/FATF y jurisdicciones
                </p>
              </div>
              <span
                className={`ml-auto px-3 py-1 rounded-full text-sm font-bold ${getRiskBadge(result.geographicRisk.riskLevel)}`}
              >
                {result.geographicRisk.riskLevel.toUpperCase()}
              </span>
            </div>
            <ul className="space-y-1 mb-3">
              {result.geographicRisk.factors.map((f, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-gray-400 mt-0.5">&#8226;</span>
                  {f}
                </li>
              ))}
            </ul>
            <p className="text-sm text-gray-500">
              {result.geographicRisk.details}
            </p>
          </div>

          {/* Risk Factors Table */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Desglose de Factores de Riesgo
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                      Factor
                    </th>
                    <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">
                      Peso
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">
                      Descripción
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.riskFactors.map((f, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {f.factor}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-1 rounded text-xs font-bold ${
                            f.peso >= 20
                              ? "bg-red-100 text-red-800"
                              : f.peso >= 10
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-green-100 text-green-800"
                          }`}
                        >
                          {f.peso}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {f.descripcion}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recommendation */}
          <div
            className={`rounded-xl p-6 shadow-sm border-2 ${
              result.riskLevel === "critico" || result.riskLevel === "alto"
                ? "bg-red-50 border-red-300"
                : result.riskLevel === "medio"
                  ? "bg-yellow-50 border-yellow-300"
                  : "bg-green-50 border-green-300"
            }`}
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Recomendación del Sistema
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {result.recomendacion}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
