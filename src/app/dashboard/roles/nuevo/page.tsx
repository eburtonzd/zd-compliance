"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "dd_personas", label: "DD Personas" },
  { key: "dd_empresas", label: "DD Empresas" },
  { key: "verificacion_id", label: "Verificacion ID" },
  { key: "verificacion_empresa", label: "Verificacion Empresa" },
  { key: "kyc_investigacion", label: "KYC Investigacion" },
  { key: "matriz_riesgo", label: "Matriz de Riesgo" },
  { key: "reportes_uaf", label: "Reportes UAF" },
  { key: "documentos", label: "Documentos" },
  { key: "user_management", label: "Gestion Usuarios" },
];

const ACTIONS = ["ver", "crear", "editar", "eliminar", "aprobar", "enviar"];

const ACTION_LABELS: Record<string, string> = {
  ver: "Ver",
  crear: "Crear",
  editar: "Editar",
  eliminar: "Eliminar",
  aprobar: "Aprobar",
  enviar: "Enviar",
};

export default function NuevoRolPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const togglePermission = (module: string, action: string) => {
    setPermissions((prev) => {
      const current = prev[module] || [];
      if (current.includes(action)) {
        return { ...prev, [module]: current.filter((a) => a !== action) };
      } else {
        return { ...prev, [module]: [...current, action] };
      }
    });
  };

  const toggleAllModule = (module: string) => {
    setPermissions((prev) => {
      const current = prev[module] || [];
      if (current.length === ACTIONS.length) {
        return { ...prev, [module]: [] };
      } else {
        return { ...prev, [module]: [...ACTIONS] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/tenant/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, permissions }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear rol");
      }

      router.push("/dashboard/roles");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Rol</h2>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del Rol
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
            placeholder="Ej: Analista Senior"
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Permisos</h3>

          <div className="space-y-4">
            {MODULES.map((mod) => (
              <div key={mod.key} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-800">{mod.label}</h4>
                  <button
                    type="button"
                    onClick={() => toggleAllModule(mod.key)}
                    className="text-xs text-gold-600 hover:text-gold-700 font-medium"
                  >
                    {(permissions[mod.key] || []).length === ACTIONS.length
                      ? "Quitar todos"
                      : "Seleccionar todos"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {ACTIONS.map((action) => (
                    <label
                      key={action}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={(permissions[mod.key] || []).includes(action)}
                        onChange={() => togglePermission(mod.key, action)}
                        className="rounded border-gray-300 text-gold-500 focus:ring-gold-400"
                      />
                      <span className="text-sm text-gray-700">
                        {ACTION_LABELS[action]}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-gold-500 text-white px-6 py-2 rounded-lg hover:bg-gold-600 transition font-medium disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar Rol"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/roles")}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
