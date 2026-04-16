"use client";

import { useEffect, useState } from "react";

interface CurrentPlan {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
}

interface TenantInfo {
  name: string;
  ruc: string;
  activo: boolean;
  plan: CurrentPlan | null;
}

interface AvailablePlan {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  features: string[];
  recomendado: boolean;
}

interface ActivePaymentMethod {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

interface PaymentRow {
  id: string;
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

export default function DashboardPagosPage() {
  const [tenant, setTenant] = useState<TenantInfo | null>(null);
  const [availablePlans, setAvailablePlans] = useState<AvailablePlan[]>([]);
  const [methods, setMethods] = useState<ActivePaymentMethod[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; type: "info" | "error" | "success" } | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) {
      setMsg({
        text: "El pago fue recibido. Si fue aprobado, el plan se activará automáticamente.",
        type: "success",
      });
    } else if (params.get("cancel")) {
      setMsg({ text: "El pago fue cancelado.", type: "info" });
    }
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [panelRes, plansRes, methodsRes, paymentsRes] = await Promise.all([
        fetch("/api/tenant/panel"),
        fetch("/api/planes"),
        fetch("/api/admin/payment-methods").catch(() => null),
        fetch("/api/payments"),
      ]);

      if (panelRes.ok) {
        const d = await panelRes.json();
        if (d?.tenant) {
          setTenant({
            name: d.tenant.name,
            ruc: d.tenant.ruc,
            activo: d.tenant.activo,
            plan: d.tenant.plan
              ? {
                  id: d.tenant.plan.id,
                  nombre: d.tenant.plan.nombre,
                  precio: d.tenant.plan.precio,
                  limiteUsuarios: d.tenant.plan.limiteUsuarios,
                  limiteVerificaciones: d.tenant.plan.limiteVerificaciones,
                }
              : null,
          });
        }
      }

      if (plansRes.ok) {
        const plans = await plansRes.json();
        if (Array.isArray(plans)) setAvailablePlans(plans);
      }

      // try public endpoint for active payment methods
      const activeMethods = await fetch("/api/payments/methods")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);

      if (Array.isArray(activeMethods)) {
        setMethods(activeMethods);
      } else if (methodsRes && methodsRes.ok) {
        // fallback (super_admin may see all)
        const all = await methodsRes.json();
        setMethods(
          (Array.isArray(all) ? all : []).filter(
            (m: { activo: boolean }) => m.activo
          )
        );
      }

      if (paymentsRes.ok) setPayments(await paymentsRes.json());
    } finally {
      setLoading(false);
    }
  }

  async function handlePay(planId: string, methodCodigo: string) {
    setProcessing(true);
    setMsg(null);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, paymentMethodCodigo: methodCodigo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ text: data.error || "Error iniciando pago", type: "error" });
        return;
      }
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }
      setMsg({
        text: data.message || "Pago iniciado correctamente",
        type: "success",
      });
      fetchAll();
    } catch {
      setMsg({ text: "Error iniciando pago", type: "error" });
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  const currentPlan = tenant?.plan;
  const selectedPlan = selectedPlanId
    ? availablePlans.find((p) => p.id === selectedPlanId)
    : null;

  return (
    <div className="space-y-8">
      {msg && (
        <div
          className={`rounded-lg p-3 text-sm border ${
            msg.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : msg.type === "success"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-gold-50 border-gold-200 text-gold-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Section 1: Pagar Plan */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Pagar Plan</h2>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide">
                Plan actual
              </div>
              <div className="text-xl font-bold text-gray-800">
                {currentPlan ? currentPlan.nombre : "Sin plan activo"}
              </div>
              {currentPlan && (
                <div className="text-sm text-gray-500 mt-1">
                  ${currentPlan.precio.toFixed(2)} USD /mes —{" "}
                  {currentPlan.limiteUsuarios} usuarios,{" "}
                  {currentPlan.limiteVerificaciones} verificaciones
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Tenant</div>
              <div className="text-sm font-medium text-gray-800">
                {tenant?.name || "-"}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">
            Renovar o cambiar plan
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availablePlans.map((p) => {
              const isCurrent = currentPlan?.id === p.id;
              const isSelected = selectedPlanId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlanId(p.id)}
                  className={`text-left border rounded-xl p-4 transition ${
                    isSelected
                      ? "border-gold-500 bg-gold-50 shadow"
                      : "border-gray-200 bg-white hover:border-gold-300"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="font-bold text-gray-800">{p.nombre}</div>
                    {p.recomendado && (
                      <span className="inline-flex px-2 py-0.5 text-xs font-semibold rounded-full bg-gold-500 text-white">
                        Recomendado
                      </span>
                    )}
                  </div>
                  <div className="text-2xl font-bold text-gold-600">
                    ${p.precio.toFixed(2)}
                    <span className="text-sm font-normal text-gray-500">
                      {" "}
                      /mes
                    </span>
                  </div>
                  <ul className="text-xs text-gray-600 mt-3 space-y-1">
                    {p.features?.slice(0, 4).map((f, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <span className="text-gold-500">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  {isCurrent && (
                    <div className="mt-3 text-xs font-semibold text-green-700">
                      Tu plan actual
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {selectedPlan && (
          <div className="bg-white rounded-xl shadow-sm border border-gold-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">
              Elegir método de pago para{" "}
              <span className="text-gold-600">{selectedPlan.nombre}</span> — $
              {selectedPlan.precio.toFixed(2)}
            </h3>
            {methods.length === 0 ? (
              <div className="text-sm text-gray-500 italic">
                No hay métodos de pago activos. Contacte al administrador.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {methods.map((m) => (
                  <div
                    key={m.id}
                    className="border border-gray-200 rounded-lg p-4 flex flex-col"
                  >
                    <div className="font-semibold text-gray-800">
                      {m.nombre}
                    </div>
                    {m.descripcion && (
                      <div className="text-xs text-gray-500 mt-1 flex-1">
                        {m.descripcion}
                      </div>
                    )}
                    <button
                      onClick={() => handlePay(selectedPlan.id, m.codigo)}
                      disabled={processing}
                      className="mt-3 bg-gold-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gold-600 transition disabled:opacity-50"
                    >
                      {processing ? "Procesando..." : `Pagar con ${m.nombre}`}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 2: My Payment History */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Mi Historial de Pagos
        </h2>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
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
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Referencia
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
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
                        estadoBadge[p.estado] || "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {p.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {formatDate(p.fechaPago || p.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-500">
                    {p.referencia || "-"}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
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
    </div>
  );
}
