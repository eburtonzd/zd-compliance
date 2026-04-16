"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

const MODULOS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "dd_personas", label: "DD Personas" },
  { key: "dd_empresas", label: "DD Empresas" },
  { key: "verificacion_id", label: "Verificacion ID" },
  { key: "verificacion_empresa", label: "Verificacion Empresa" },
  { key: "kyc_investigacion", label: "KYC Investigacion" },
  { key: "matriz_riesgo", label: "Matriz de Riesgo" },
  { key: "reportes_uaf", label: "Reportes UAF" },
  { key: "documentos", label: "Documentos" },
];

export default function EditarPlanPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState<number>(0);
  const [limiteUsuarios, setLimiteUsuarios] = useState<number>(5);
  const [limiteVerificaciones, setLimiteVerificaciones] = useState<number>(100);
  const [orden, setOrden] = useState<number>(0);
  const [recomendado, setRecomendado] = useState(false);
  const [activo, setActivo] = useState(true);
  const [modulosActivos, setModulosActivos] = useState<string[]>([]);
  const [featuresText, setFeaturesText] = useState("");

  useEffect(() => {
    fetch(`/api/admin/planes/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && !data.error) {
          setNombre(data.nombre);
          setPrecio(data.precio);
          setLimiteUsuarios(data.limiteUsuarios);
          setLimiteVerificaciones(data.limiteVerificaciones);
          setOrden(data.orden);
          setRecomendado(data.recomendado);
          setActivo(data.activo);
          setModulosActivos(data.modulosActivos || []);
          setFeaturesText((data.features || []).join("\n"));
        } else {
          setError("Plan no encontrado");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Error al cargar el plan");
        setLoading(false);
      });
  }, [id]);

  function toggleModulo(key: string) {
    setModulosActivos((prev) =>
      prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!nombre.trim()) {
      setError("El nombre es requerido");
      return;
    }

    setSaving(true);
    try {
      const features = featuresText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const res = await fetch(`/api/admin/planes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          precio,
          limiteUsuarios,
          limiteVerificaciones,
          modulosActivos,
          features,
          recomendado,
          activo,
          orden,
        }),
      });

      if (res.ok) {
        router.push("/admin/planes");
      } else {
        const data = await res.json();
        setError(data.error || "Error al actualizar el plan");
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
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Editar Plan</h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">{error}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Precio mensual *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={precio}
              onChange={(e) => setPrecio(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Orden</label>
            <input
              type="number"
              min="0"
              value={orden}
              onChange={(e) => setOrden(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Limite usuarios *</label>
            <input
              type="number"
              min="1"
              value={limiteUsuarios}
              onChange={(e) => setLimiteUsuarios(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Limite verificaciones *</label>
            <input
              type="number"
              min="1"
              value={limiteVerificaciones}
              onChange={(e) => setLimiteVerificaciones(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400"
              required
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="recomendado"
              checked={recomendado}
              onChange={(e) => setRecomendado(e.target.checked)}
              className="h-4 w-4 text-gold-500 border-gray-300 rounded focus:ring-gold-400"
            />
            <label htmlFor="recomendado" className="text-sm font-medium text-gray-700">Recomendado</label>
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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Modulos activos</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MODULOS.map((m) => (
              <label
                key={m.key}
                className={`flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer transition text-sm ${
                  modulosActivos.includes(m.key)
                    ? "border-gold-400 bg-gold-50 text-gold-800"
                    : "border-gray-200 hover:border-gold-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={modulosActivos.includes(m.key)}
                  onChange={() => toggleModulo(m.key)}
                  className="h-4 w-4 text-gold-500 border-gray-300 rounded focus:ring-gold-400"
                />
                {m.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Features (una por linea)
          </label>
          <textarea
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            rows={5}
            placeholder={"5 usuarios\n100 verificaciones/mes\nSoporte prioritario"}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push("/admin/planes")}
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
