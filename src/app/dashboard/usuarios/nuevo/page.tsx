"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_ROLES } from "@/lib/rbac";

interface CustomRoleRef {
  id: string;
  name: string;
}

export default function NuevoUsuarioPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customRoles, setCustomRoles] = useState<CustomRoleRef[]>([]);
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    role: "consultor",
    customRoleId: "",
  });

  useEffect(() => {
    fetch("/api/tenant/roles")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCustomRoles(data.map((r: { id: string; name: string }) => ({ id: r.id, name: r.name })));
        }
      })
      .catch(() => setCustomRoles([]));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/tenant/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: form.nombre,
          email: form.email,
          role: form.role,
          customRoleId: form.customRoleId || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al crear usuario");
      }

      router.push("/dashboard/usuarios");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear usuario");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Nuevo Usuario</h2>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
          <input
            type="text"
            required
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
          />
        </div>

        <div className="bg-gold-50 border border-gold-200 rounded-lg p-3">
          <p className="text-sm text-gold-700">
            Se generara una contrasena temporal y se enviara por email al usuario.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rol Base</label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
          >
            {ALL_ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Rol Personalizado <span className="text-gray-400 font-normal">(opcional)</span>
          </label>
          <select
            value={form.customRoleId}
            onChange={(e) => setForm({ ...form, customRoleId: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
          >
            <option value="">— Ninguno —</option>
            {customRoles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Los permisos del rol personalizado se suman a los del rol base. Configúralos en <a href="/dashboard/roles" className="text-gold-600 hover:underline">Roles</a>.
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-gold-500 text-white px-6 py-2 rounded-lg hover:bg-gold-600 transition font-medium disabled:opacity-50"
          >
            {loading ? "Creando..." : "Crear Usuario"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/usuarios")}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
