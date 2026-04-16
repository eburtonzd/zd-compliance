"use client";

import { useEffect, useState } from "react";
import { getRiskColor, calcularNivelRiesgo } from "@/lib/utils";

interface RiskFactor {
  id: string;
  factor: string;
  probabilidad: number;
  impacto: number;
  nivelRiesgo: string;
  mitigacion: string | null;
  dueDiligence: {
    client: { nombre: string } | null;
    company: { nombre: string } | null;
  };
}

interface DD {
  id: string;
  client: { nombre: string } | null;
  company: { nombre: string } | null;
}

export default function MatrizRiesgoPage() {
  const [factors, setFactors] = useState<RiskFactor[]>([]);
  const [ddList, setDdList] = useState<DD[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    factor: "",
    probabilidad: 1,
    impacto: 1,
    mitigacion: "",
    dueDiligenceId: "",
  });

  const fetchData = () => {
    Promise.all([
      fetch("/api/risk-matrix").then((r) => r.json()),
      fetch("/api/due-diligence").then((r) => r.json()),
    ]).then(([f, d]) => {
      setFactors(Array.isArray(f) ? f : []);
      setDdList(Array.isArray(d) ? d : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/risk-matrix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    setForm({ factor: "", probabilidad: 1, impacto: 1, mitigacion: "", dueDiligenceId: "" });
    fetchData();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/risk-matrix?id=${id}`, { method: "DELETE" });
    fetchData();
  };

  const downloadMatrix = () => {
    const content = `
MATRIZ DE RIESGO
ZD Legal Services - Panamá
${"=".repeat(50)}
Fecha: ${new Date().toLocaleDateString("es-PA")}

${"Factor".padEnd(30)} | Prob | Imp | Nivel    | Mitigación
${"-".repeat(90)}
${factors.map((f) =>
  `${f.factor.padEnd(30)} | ${String(f.probabilidad).padEnd(4)} | ${String(f.impacto).padEnd(3)} | ${f.nivelRiesgo.padEnd(8)} | ${f.mitigacion || "N/A"}`
).join("\n")}

Resumen:
- Total factores: ${factors.length}
- Alto riesgo: ${factors.filter((f) => f.nivelRiesgo === "alto").length}
- Medio riesgo: ${factors.filter((f) => f.nivelRiesgo === "medio").length}
- Bajo riesgo: ${factors.filter((f) => f.nivelRiesgo === "bajo").length}
    `.trim();

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Matriz_Riesgo_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewNivel = calcularNivelRiesgo(form.probabilidad, form.impacto);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Matriz de Riesgo</h1>
          <p className="text-gray-500 mt-1">Evaluación de factores de riesgo por probabilidad e impacto</p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadMatrix} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition">Descargar</button>
          <button onClick={() => setShowForm(!showForm)} className="bg-gold-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-gold-600 transition">
            {showForm ? "Cancelar" : "Agregar Factor"}
          </button>
        </div>
      </div>

      {/* Visual Matrix 5x5 */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Mapa de Calor</h3>
        <div className="overflow-x-auto">
          <div className="min-w-[400px]">
            <div className="flex items-end mb-1">
              <div className="w-20 text-xs text-gray-500 text-right pr-2">Impacto</div>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex-1 text-center text-xs text-gray-500">{i}</div>
              ))}
            </div>
            {[5, 4, 3, 2, 1].map((prob) => (
              <div key={prob} className="flex items-center mb-1">
                <div className="w-20 text-xs text-gray-500 text-right pr-2">Prob {prob}</div>
                {[1, 2, 3, 4, 5].map((imp) => {
                  const score = prob * imp;
                  const bg = score <= 6 ? "bg-green-200" : score <= 15 ? "bg-yellow-200" : "bg-red-200";
                  const count = factors.filter((f) => f.probabilidad === prob && f.impacto === imp).length;
                  return (
                    <div key={imp} className={`flex-1 h-12 ${bg} rounded m-0.5 flex items-center justify-center text-xs font-medium`}>
                      {count > 0 ? count : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-4 mt-3 text-xs">
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-200 rounded" /> Bajo (1-6)</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-yellow-200 rounded" /> Medio (7-15)</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-200 rounded" /> Alto (16-25)</span>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Nuevo Factor de Riesgo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Factor de Riesgo *</label>
              <input value={form.factor} onChange={(e) => setForm({ ...form, factor: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">DD Asociada</label>
              <select value={form.dueDiligenceId} onChange={(e) => setForm({ ...form, dueDiligenceId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900">
                <option value="">Seleccionar</option>
                {ddList.map((d) => (
                  <option key={d.id} value={d.id}>{d.client?.nombre || d.company?.nombre || d.id}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Probabilidad (1-5) *</label>
                <input type="number" min={1} max={5} value={form.probabilidad} onChange={(e) => setForm({ ...form, probabilidad: parseInt(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900" />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Impacto (1-5) *</label>
                <input type="number" min={1} max={5} value={form.impacto} onChange={(e) => setForm({ ...form, impacto: parseInt(e.target.value) })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nivel Calculado</label>
              <span className={`px-3 py-2 rounded-lg text-sm font-medium inline-block ${getRiskColor(previewNivel)}`}>
                {previewNivel} ({form.probabilidad * form.impacto})
              </span>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Medida de Mitigación</label>
              <textarea value={form.mitigacion} onChange={(e) => setForm({ ...form, mitigacion: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900" />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="bg-gold-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-gold-600 transition">Agregar</button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : factors.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <p className="text-gray-500">No hay factores de riesgo registrados</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Factor</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Cliente/Empresa</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Prob.</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Imp.</th>
                  <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Score</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Nivel</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Mitigación</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Acción</th>
                </tr>
              </thead>
              <tbody>
                {factors.map((f) => (
                  <tr key={f.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{f.factor}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{f.dueDiligence?.client?.nombre || f.dueDiligence?.company?.nombre || "-"}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-900">{f.probabilidad}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-900">{f.impacto}</td>
                    <td className="px-4 py-3 text-sm text-center font-bold text-gray-900">{f.probabilidad * f.impacto}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(f.nivelRiesgo)}`}>{f.nivelRiesgo}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{f.mitigacion || "-"}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(f.id)} className="text-red-600 hover:text-red-800 text-sm">Eliminar</button>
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
