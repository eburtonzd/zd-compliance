"use client";

import { useEffect, useState } from "react";

interface TenantConsumo {
  id: string;
  nombre: string;
  plan: string;
  precioMensual: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  activo: boolean;
  usuarios: number;
  verificacionesKYC: number;
  verificacionesKYB: number;
  dueDiligences: number;
  reportesUAF: number;
}

const planBadgeColors: Record<string, string> = {
  Basico: "bg-gray-100 text-gray-800",
  Profesional: "bg-gold-500 text-white",
  Enterprise: "bg-purple-100 text-purple-800",
  "Sin plan": "bg-red-100 text-red-800",
};

export default function ConsumoPage() {
  const [tenants, setTenants] = useState<TenantConsumo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/consumo")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTenants(data);
      })
      .catch(() => setTenants([]))
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = tenants.reduce((sum, t) => sum + t.precioMensual, 0);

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
        <h2 className="text-2xl font-bold text-gray-800">Consumo y Facturacion</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Precio Mensual</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Usuarios</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Verif. KYC</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Verif. KYB</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">DD Total</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Reportes UAF</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tenants.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{t.nombre}</td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full capitalize ${planBadgeColors[t.plan] || "bg-gray-100 text-gray-800"}`}>
                      {t.plan}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-right text-gray-800 font-medium">
                    ${t.precioMensual.toFixed(2)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                    {t.usuarios} / {t.limiteUsuarios}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                    {t.verificacionesKYC} / {t.limiteVerificaciones}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                    {t.verificacionesKYB}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                    {t.dueDiligences}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-center text-gray-600">
                    {t.reportesUAF}
                  </td>
                </tr>
              ))}
              {tenants.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">No hay tenants registrados</td>
                </tr>
              )}
            </tbody>
            {tenants.length > 0 && (
              <tfoot className="bg-gray-50">
                <tr>
                  <td className="px-4 py-3 text-sm font-bold text-gray-800">Total</td>
                  <td className="px-4 py-3"></td>
                  <td className="px-4 py-3 text-sm text-right font-bold text-gold-600">
                    ${totalRevenue.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-medium text-gray-600">
                    {tenants.reduce((s, t) => s + t.usuarios, 0)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-medium text-gray-600">
                    {tenants.reduce((s, t) => s + t.verificacionesKYC, 0)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-medium text-gray-600">
                    {tenants.reduce((s, t) => s + t.verificacionesKYB, 0)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-medium text-gray-600">
                    {tenants.reduce((s, t) => s + t.dueDiligences, 0)}
                  </td>
                  <td className="px-4 py-3 text-sm text-center font-medium text-gray-600">
                    {tenants.reduce((s, t) => s + t.reportesUAF, 0)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
