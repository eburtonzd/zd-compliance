"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { getRoleLabel, ALL_ROLES } from "@/lib/rbac";

interface CustomRoleRef {
  id: string;
  name: string;
}

interface UserItem {
  id: string;
  name: string | null;
  email: string;
  role: string;
  customRoleId: string | null;
  customRole: CustomRoleRef | null;
  createdAt: string;
}

interface PermissionsResponse {
  role: string;
  customRoleId: string | null;
  can: Record<string, Record<string, boolean>>;
}

const roleBadgeColors: Record<string, string> = {
  admin: "bg-gold-500 text-white",
  oficial_cumplimiento: "bg-blue-100 text-blue-800",
  enlace: "bg-purple-100 text-purple-800",
  consultor: "bg-green-100 text-green-800",
  auditor: "bg-gray-100 text-gray-800",
};

export default function DashboardUsuariosPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [customRoles, setCustomRoles] = useState<CustomRoleRef[]>([]);
  const [perms, setPerms] = useState<PermissionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const canCreate = perms?.can?.user_management?.crear ?? false;
  const canEdit = perms?.can?.user_management?.editar ?? false;

  useEffect(() => {
    Promise.all([
      fetch("/api/tenant/usuarios").then((r) => r.json()),
      fetch("/api/profile/permissions").then((r) => r.json()),
      fetch("/api/tenant/roles").then((r) => r.json()),
    ])
      .then(([usersData, permsData, rolesData]) => {
        if (Array.isArray(usersData)) setUsers(usersData);
        if (permsData && typeof permsData === "object" && "can" in permsData) {
          setPerms(permsData as PermissionsResponse);
        }
        if (Array.isArray(rolesData)) {
          setCustomRoles(rolesData.map((r: { id: string; name: string }) => ({ id: r.id, name: r.name })));
        }
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/tenant/usuarios", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCustomRoleChange = async (userId: string, customRoleId: string) => {
    setUpdatingId(userId);
    try {
      const res = await fetch("/api/tenant/usuarios", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, customRoleId: customRoleId || null }),
      });
      if (res.ok) {
        const updated = await res.json();
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? { ...u, customRoleId: updated.customRoleId, customRole: updated.customRole }
              : u
          )
        );
      }
    } finally {
      setUpdatingId(null);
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Usuarios</h2>
        {canCreate && (
          <Link
            href="/dashboard/usuarios/nuevo"
            className="bg-gold-500 text-white px-4 py-2 rounded-lg hover:bg-gold-600 transition font-medium"
          >
            Nuevo Usuario
          </Link>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol Base</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol Personalizado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{user.name || "-"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {canEdit && user.id !== session?.user?.id ? (
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        disabled={updatingId === user.id}
                        className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none disabled:opacity-50"
                      >
                        {ALL_ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${roleBadgeColors[user.role] || "bg-gold-100 text-gold-800"}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {canEdit && user.id !== session?.user?.id ? (
                      <select
                        value={user.customRoleId || ""}
                        onChange={(e) => handleCustomRoleChange(user.id, e.target.value)}
                        disabled={updatingId === user.id}
                        className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-gold-400 focus:border-gold-400 outline-none disabled:opacity-50"
                      >
                        <option value="">— Ninguno —</option>
                        {customRoles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm text-gray-600">
                        {user.customRole?.name ?? "—"}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No hay usuarios registrados</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
