"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { getRoleLabel } from "@/lib/rbac";

interface TenantUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
}

interface PlanInfo {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
}

interface TenantDetail {
  id: string;
  name: string;
  ruc: string;
  tipo: string;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
  activo: boolean;
  planId: string | null;
  plan: PlanInfo | null;
  createdAt: string;
  _count: { users: number };
  users: TenantUser[];
}

export default function TenantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [allPlans, setAllPlans] = useState<PlanInfo[]>([]);
  const [form, setForm] = useState({
    nombre: "",
    ruc: "",
    tipo: "",
    direccion: "",
    telefono: "",
    email: "",
    activo: true,
    planId: "" as string | null,
  });

  useEffect(() => {
    Promise.all([
      fetch(`/api/admin/tenants/${params.id}`).then((r) => r.json()),
      fetch("/api/admin/planes").then((r) => r.json()),
    ]).then(([data, plans]) => {
      if (data && !data.error) {
        setTenant(data);
        setForm({
          nombre: data.name || "",
          ruc: data.ruc || "",
          tipo: data.tipo || "",
          direccion: data.direccion || "",
          telefono: data.telefono || "",
          email: data.email || "",
          activo: data.activo,
          planId: data.planId || null,
        });
      }
      if (Array.isArray(plans)) setAllPlans(plans);
    }).catch(() => setTenant(null)).finally(() => setLoading(false));
  }, [params.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/tenants/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated = await res.json();
        setTenant((prev) => (prev ? { ...prev, ...updated } : prev));
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500"></div>
      </div>
    );
  }

  if (!tenant) {
    return <div className="text-center text-gray-500 py-12">Tenant no encontrado</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{tenant.name}</h2>
        <div className="flex gap-3">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="bg-gold-500 text-white px-4 py-2 rounded-lg hover:bg-gold-600 transition font-medium"
            >
              Editar
            </button>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-gold-500 text-white px-4 py-2 rounded-lg hover:bg-gold-600 transition font-medium disabled:opacity-50"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
              >
                Cancelar
              </button>
            </>
          )}
          <button
            onClick={() => router.push("/admin/tenants")}
            className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Volver
          </button>
        </div>
      </div>

      {/* Tenant Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Informacion del Tenant</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Nombre</label>
            {editing ? (
              <input
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              />
            ) : (
              <p className="text-gray-800">{tenant.name}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">RUC</label>
            {editing ? (
              <input
                type="text"
                value={form.ruc}
                onChange={(e) => setForm({ ...form, ruc: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              />
            ) : (
              <p className="text-gray-800">{tenant.ruc}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Tipo</label>
            {editing ? (
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              >
                <option value="abogados">Abogados</option>
                <option value="inmobiliaria">Inmobiliaria</option>
                <option value="contadores">Contadores</option>
                <option value="fiduciaria">Fiduciaria</option>
                <option value="otro">Otro</option>
              </select>
            ) : (
              <p className="text-gray-800 capitalize">{tenant.tipo}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Activo</label>
            {editing ? (
              <select
                value={form.activo ? "true" : "false"}
                onChange={(e) => setForm({ ...form, activo: e.target.value === "true" })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              >
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            ) : (
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${tenant.activo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                {tenant.activo ? "Activo" : "Inactivo"}
              </span>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Direccion</label>
            {editing ? (
              <input
                type="text"
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              />
            ) : (
              <p className="text-gray-800">{tenant.direccion || "-"}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Telefono</label>
            {editing ? (
              <input
                type="text"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              />
            ) : (
              <p className="text-gray-800">{tenant.telefono || "-"}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
            {editing ? (
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              />
            ) : (
              <p className="text-gray-800">{tenant.email || "-"}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Creacion</label>
            <p className="text-gray-800">{formatDate(tenant.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Plan */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Plan Asignado</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Plan</label>
            {editing ? (
              <select
                value={form.planId || ""}
                onChange={(e) => setForm({ ...form, planId: e.target.value || null })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none"
              >
                <option value="">Sin plan</option>
                {allPlans.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre} (${p.precio}/mes)</option>
                ))}
              </select>
            ) : (
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${tenant.plan ? "bg-gold-100 text-gold-800" : "bg-gray-100 text-gray-600"}`}>
                {tenant.plan?.nombre || "Sin plan"}
              </span>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Precio Mensual</label>
            <p className="text-gray-800">${tenant.plan?.precio?.toFixed(2) ?? "0.00"}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Limite de Usuarios</label>
            <p className="text-gray-800">{tenant.plan?.limiteUsuarios ?? "N/A"}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Limite de Verificaciones</label>
            <p className="text-gray-800">{tenant.plan?.limiteVerificaciones ?? "N/A"}</p>
          </div>
        </div>
      </div>

      {/* Users in tenant */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Usuarios ({tenant._count.users})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tenant.users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{user.name || "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gold-100 text-gold-800">
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
              {tenant.users.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No hay usuarios en este tenant</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
