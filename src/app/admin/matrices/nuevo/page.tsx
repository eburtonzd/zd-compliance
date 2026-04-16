"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface FactorRow {
  factor: string;
  categoria: string;
  probabilidad: number;
  impacto: number;
  mitigacion: string;
}

const EMPTY_FACTOR: FactorRow = {
  factor: "",
  categoria: "cliente",
  probabilidad: 3,
  impacto: 3,
  mitigacion: "",
};

const CATEGORIAS = [
  { value: "cliente", label: "Cliente" },
  { value: "geografico", label: "Geografico" },
  { value: "producto", label: "Producto" },
  { value: "canal", label: "Canal" },
];

export default function NuevaMatrizPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [sector, setSector] = useState("");
  const [sectorLabel, setSectorLabel] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [factores, setFactores] = useState<FactorRow[]>([{ ...EMPTY_FACTOR }]);

  function updateFactor(index: number, field: keyof FactorRow, value: string | number) {
    setFactores((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  }

  function removeFactor(index: number) {
    setFactores((prev) => prev.filter((_, i) => i !== index));
  }

  function addFactor() {
    setFactores((prev) => [...prev, { ...EMPTY_FACTOR }]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!sector.trim() || !sectorLabel.trim()) {
      setError("Sector y nombre del sector son requeridos");
      return;
    }

    const validFactores = factores.filter((f) => f.factor.trim());
    if (validFactores.length === 0) {
      setError("Debe agregar al menos un factor de riesgo");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/matrices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sector: sector.trim(),
          sectorLabel: sectorLabel.trim(),
          descripcion: descripcion.trim(),
          factores: validFactores,
        }),
      });

      if (res.ok) {
        router.push("/admin/matrices");
      } else {
        const data = await res.json();
        setError(data.error || "Error al crear la matriz");
      }
    } catch {
      setError("Error de conexion");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Nueva Matriz de Riesgo</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">{error}</div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sector (slug) *</label>
              <input
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"))}
                placeholder="ej: inmobiliaria"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del sector *</label>
              <input
                type="text"
                value={sectorLabel}
                onChange={(e) => setSectorLabel(e.target.value)}
                placeholder="ej: Sector Inmobiliario"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400 text-sm"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Factores de Riesgo</h3>
            <button
              type="button"
              onClick={addFactor}
              className="bg-gold-500 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-gold-600 transition text-sm"
            >
              Agregar Factor
            </button>
          </div>

          <div className="space-y-4">
            {factores.map((f, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Factor</label>
                    <input
                      type="text"
                      value={f.factor}
                      onChange={(e) => updateFactor(i, "factor", e.target.value)}
                      placeholder="Descripcion del factor de riesgo"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFactor(i)}
                    className="mt-5 text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Eliminar
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Categoria</label>
                    <select
                      value={f.categoria}
                      onChange={(e) => updateFactor(i, "categoria", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                    >
                      {CATEGORIAS.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Probabilidad (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={f.probabilidad}
                      onChange={(e) => updateFactor(i, "probabilidad", Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Impacto (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={f.impacto}
                      onChange={(e) => updateFactor(i, "impacto", Number(e.target.value))}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Mitigacion</label>
                  <textarea
                    value={f.mitigacion}
                    onChange={(e) => updateFactor(i, "mitigacion", e.target.value)}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
                  />
                </div>
              </div>
            ))}

            {factores.length === 0 && (
              <p className="text-center text-gray-400 text-sm py-4">No hay factores. Haga clic en &quot;Agregar Factor&quot; para comenzar.</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/matrices")}
            className="border border-gray-300 text-gray-700 px-5 py-2 rounded-lg font-medium hover:bg-gray-50 transition text-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-gold-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar Matriz"}
          </button>
        </div>
      </form>
    </div>
  );
}
