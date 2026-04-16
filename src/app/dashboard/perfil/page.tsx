"use client";

import { useEffect, useState } from "react";

interface Profile {
  id: string;
  name: string | null;
  email: string;
  role: string;
  tenantName: string | null;
  createdAt: string;
}

const roleLabels: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Administrador",
  oficial_cumplimiento: "Oficial de Cumplimiento",
  analista: "Analista",
  consultor: "Consultor",
};

export default function PerfilPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data && !data.error) {
          setProfile(data);
          setName(data.name || "");
          setEmail(data.email || "");
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Error al guardar" });
      } else {
        setMessage({ type: "success", text: "Perfil actualizado correctamente" });
        setProfile((prev) => prev ? { ...prev, name: data.name, email: data.email } : prev);
      }
    } catch {
      setMessage({ type: "error", text: "Error de conexion" });
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-12 text-gray-500">No se pudo cargar el perfil</div>;
  }

  const initial = (profile.name || profile.email || "U").charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {/* Avatar */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-gold-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-2xl">{initial}</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{profile.name || "Sin nombre"}</h2>
            <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gold-100 text-gold-700`}>
              {roleLabels[profile.role] || profile.role}
            </span>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/20 focus:border-gold-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
            <div className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
              {roleLabels[profile.role] || profile.role}
            </div>
          </div>

          {profile.tenantName && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Organizacion</label>
              <div className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
                {profile.tenantName}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Miembro desde</label>
            <div className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
              {new Date(profile.createdAt).toLocaleDateString("es-PA", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mt-4 px-4 py-3 rounded-lg text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}>
            {message.text}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-6 pt-6 border-t border-gray-100">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-gold-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-gold-600 transition disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar Cambios"}
          </button>
          <a
            href="/cambiar-password"
            className="text-gold-600 hover:text-gold-700 font-medium text-sm"
          >
            Cambiar Contrasena
          </a>
        </div>
      </div>
    </div>
  );
}
