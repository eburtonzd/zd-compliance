"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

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

export default function EditarMatrizPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [sector, setSector] = useState("");
  const [sectorLabel, setSectorLabel] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [activo, setActivo] = useState(true);
  const [factores, setFactores] = useState<FactorRow[]>([]);

  useEffect(() => {
    fetch(`/api/admin/matrices/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("No encontrada");
        return r.json();
      })
      .then((data) => {
        setSector(data.sector || "");
        setSectorLabel(data.sectorLabel || "");
        setDescripcion(data.descripcion || "");
        setActivo(data.activo ?? true);
        setFactores(data.factores || []);
      })
      .catch(() => setError("No se pudo cargar la matriz"))
      .finally(() => setLoading(false));
  }, [id]);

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

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/matrices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sector: sector.trim(),
          sectorLabel: sectorLabel.trim(),
          descripcion: descripcion.trim(),
          activo,
          factores: validFactores,
        }),
      });

      if (res.ok) {
        router.push("/admin/matrices");
      } else {
        const data = await res.json();
        setError(data.error || "Error al actualizar la matriz");
      }
    } catch {
      setError("Error de conexion");
    } finally {
      setSaving(false);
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
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Editar Matriz de Riesgo</h2>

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

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="activo"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              className="h-4 w-4 text-gold-500 border-gray-300 rounded focus:ring-gold-400"
            />
            <label htmlFor="activo" className="text-sm font-medium text-gray-700">Activo</label>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Factores de Riesgo ({factores.length})</h3>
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
            disabled={saving}
            className="bg-gold-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
        </div>
      </form>
    </div>
  );
}
