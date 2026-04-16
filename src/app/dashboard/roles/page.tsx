"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { getRoleLabel, ALL_ROLES } from "@/lib/rbac";

interface CustomRole {
  id: string;
  name: string;
  permissions: string;
  createdAt: string;
  tenant?: { name: string };
  _count: { users: number };
}

export default function RolesPage() {
  const [roles, setRoles] = useState<CustomRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await fetch("/api/tenant/roles");
      if (!res.ok) throw new Error("Error al cargar roles");
      const data = await res.json();
      setRoles(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar este rol?")) return;

    try {
      const res = await fetch(`/api/tenant/roles?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al eliminar");
      }
      setRoles(roles.filter((r) => r.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Roles</h2>
        <Link
          href="/dashboard/roles/nuevo"
          className="bg-gold-500 text-white px-4 py-2 rounded-lg hover:bg-gold-600 transition font-medium text-sm"
        >
          Crear Rol
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">{error}</div>
      )}

      {/* Predefined roles reference */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Roles Predefinidos</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {ALL_ROLES.map((r) => (
            <div key={r.value} className="bg-gray-50 rounded-lg px-4 py-3">
              <p className="text-sm font-medium text-gray-800">{r.label}</p>
              <p className="text-xs text-gray-500 mt-1">Rol del sistema</p>
            </div>
          ))}
        </div>
      </div>

      {/* Custom roles table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-700">Roles Personalizados</h3>
        </div>

        {roles.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-500">
            No hay roles personalizados creados.
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Usuarios</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Creado</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{role.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{role._count.users}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(role.createdAt).toLocaleDateString("es-PA")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {role._count.users === 0 && (
                      <button
                        onClick={() => handleDelete(role.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
