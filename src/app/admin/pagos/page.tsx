"use client";

import { useEffect, useState } from "react";

interface PaymentMethod {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  config: Record<string, unknown> | null;
  orden: number;
}

interface PaymentRow {
  id: string;
  tenant: { id: string; name: string; ruc: string } | null;
  plan: { id: string; nombre: string; precio: number } | null;
  paymentMethod: { id: string; codigo: string; nombre: string } | null;
  monto: number;
  moneda: string;
  estado: string;
  referencia: string | null;
  fechaPago: string | null;
  createdAt: string;
}

const estadoBadge: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-800",
  completado: "bg-green-100 text-green-800",
  fallido: "bg-red-100 text-red-800",
  reembolsado: "bg-gray-200 text-gray-800",
};

function formatDate(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("es-PA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPagosPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("");
  const [msg, setMsg] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [formData, setFormData] = useState({
    codigo: "",
    nombre: "",
    descripcion: "",
    configText: "{}",
    orden: 0,
  });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [mRes, pRes] = await Promise.all([
        fetch("/api/admin/payment-methods"),
        fetch("/api/payments"),
      ]);
      if (mRes.ok) setMethods(await mRes.json());
      if (pRes.ok) setPayments(await pRes.json());
    } finally {
      setLoading(false);
    }
  }

  async function toggleActivo(m: PaymentMethod) {
    setMsg("");
    const res = await fetch(`/api/admin/payment-methods/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activo: !m.activo }),
    });
    if (res.ok) {
      fetchAll();
    } else {
      const d = await res.json();
      setMsg(d.error || "Error actualizando método");
    }
  }

  async function handleDelete(m: PaymentMethod) {
    if (!confirm(`Eliminar el método "${m.nombre}"?`)) return;
    const res = await fetch(`/api/admin/payment-methods/${m.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMsg(`Método "${m.nombre}" eliminado.`);
      fetchAll();
    } else {
      const d = await res.json();
      setMsg(d.error || "Error al eliminar");
    }
  }

  function openNew() {
    setEditing(null);
    setFormData({
      codigo: "",
      nombre: "",
      descripcion: "",
      configText: "{}",
      orden: methods.length,
    });
    setShowForm(true);
  }

  function openEdit(m: PaymentMethod) {
    setEditing(m);
    setFormData({
      codigo: m.codigo,
      nombre: m.nombre,
      descripcion: m.descripcion || "",
      configText: JSON.stringify(m.config || {}, null, 2),
      orden: m.orden,
    });
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    let configObj: unknown = null;
    try {
      configObj = formData.configText.trim()
        ? JSON.parse(formData.configText)
        : null;
    } catch {
      setMsg("Config debe ser JSON válido");
      return;
    }
    const payload: Record<string, unknown> = {
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      config: configObj,
      orden: Number(formData.orden),
    };
    let res: Response;
    if (editing) {
      res = await fetch(`/api/admin/payment-methods/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      res = await fetch("/api/admin/payment-methods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          codigo: formData.codigo,
        }),
      });
    }
    if (res.ok) {
      setShowForm(false);
      setEditing(null);
      fetchAll();
    } else {
      const d = await res.json();
      setMsg(d.error || "Error al guardar");
    }
  }

  const filteredPayments = filter
    ? payments.filter((p) => p.estado === filter)
    : payments;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {msg && (
        <div className="bg-gold-50 border border-gold-200 rounded-lg p-3 text-sm text-gold-800">
          {msg}
        </div>
      )}

      {/* Section 1: Payment Methods */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Métodos de Pago</h2>
          <button
            onClick={openNew}
            className="bg-gold-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-gold-600 transition text-sm"
          >
            Nuevo Método
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Código
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Nombre
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Descripción
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Activo
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {methods.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm font-mono text-gray-600">
                    {m.codigo}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-800">
                    {m.nombre}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-600 max-w-md">
                    {m.descripcion || "-"}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <button
                      onClick={() => toggleActivo(m)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                        m.activo ? "bg-gold-500" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          m.activo ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-4 text-sm text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => openEdit(m)}
                        className="text-gold-600 hover:text-gold-700 font-medium text-xs"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(m)}
                        className="text-red-600 hover:text-red-700 font-medium text-xs"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {methods.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No hay métodos de pago configurados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Global Payments history */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Historial de Pagos Global
          </h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="completado">Completado</option>
            <option value="fallido">Fallido</option>
            <option value="reembolsado">Reembolsado</option>
          </select>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Tenant
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Plan
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Monto
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Método
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Fecha
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {p.tenant?.name || "-"}
                    {p.tenant?.ruc && (
                      <div className="text-xs text-gray-400">
                        {p.tenant.ruc}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-800">
                    {p.plan?.nombre || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-right text-gray-800 font-medium">
                    ${p.monto.toFixed(2)} {p.moneda}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p.paymentMethod?.nombre || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-center">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        estadoBadge[p.estado] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {p.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {formatDate(p.fechaPago || p.createdAt)}
                  </td>
                </tr>
              ))}
              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No hay pagos registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal for new / edit method */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-gray-800">
              {editing ? "Editar Método de Pago" : "Nuevo Método de Pago"}
            </h3>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Código (único)
              </label>
              <input
                type="text"
                required
                disabled={!!editing}
                value={formData.codigo}
                onChange={(e) =>
                  setFormData({ ...formData, codigo: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-gold-500 focus:border-gold-500 disabled:bg-gray-100 disabled:text-gray-500"
                placeholder="paguelofacil"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Nombre
              </label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({ ...formData, nombre: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={formData.descripcion}
                onChange={(e) =>
                  setFormData({ ...formData, descripcion: e.target.value })
                }
                rows={2}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Config (JSON)
                <span className="font-normal text-gray-400 ml-1">
                  — CCLW, cclg, sandbox, etc.
                </span>
              </label>
              <textarea
                value={formData.configText}
                onChange={(e) =>
                  setFormData({ ...formData, configText: e.target.value })
                }
                rows={5}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs font-mono focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
                placeholder='{"cclw":"...","sandbox":true}'
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Orden
              </label>
              <input
                type="number"
                value={formData.orden}
                onChange={(e) =>
                  setFormData({ ...formData, orden: Number(e.target.value) })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 text-sm hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-gold-500 text-white text-sm font-semibold hover:bg-gold-600"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
