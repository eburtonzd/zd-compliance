"use client";

import { useEffect, useState } from "react";

interface Plan {
  id: string;
  nombre: string;
  precio: number;
  limiteUsuarios: number;
  limiteVerificaciones: number;
  features: string[];
  recomendado: boolean;
}

interface SubscriptionData {
  id: string;
  tenantId: string;
  planId: string;
  estado: string;
  cardDisplayNum: string | null;
  cardType: string | null;
  cardHolderName: string | null;
  diaFacturacion: number;
  proximoCobro: string;
  ultimoCobro: string | null;
  intentosFallidos: number;
  plan: {
    id: string;
    nombre: string;
    precio: number;
  };
}

interface PaymentRow {
  id: string;
  monto: number;
  moneda: string;
  estado: string;
  referencia: string | null;
  fechaPago: string | null;
  createdAt: string;
  plan: { nombre: string } | null;
}

const estadoBadge: Record<string, string> = {
  activa: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  suspendida: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  cancelada: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  vencida: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
};

const paymentEstadoBadge: Record<string, string> = {
  completado: "bg-emerald-100 text-emerald-800",
  pendiente: "bg-yellow-100 text-yellow-800",
  fallido: "bg-red-100 text-red-800",
};

export default function SuscripcionPage() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Card form state
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [cardNumber, setCardNumber] = useState("");
  const [expMonth, setExpMonth] = useState("");
  const [expYear, setExpYear] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [subRes, plansRes, paymentsRes] = await Promise.all([
        fetch("/api/subscriptions"),
        fetch("/api/planes"),
        fetch("/api/payments"),
      ]);
      const subData = await subRes.json();
      const plansData = await plansRes.json();
      const paymentsData = await paymentsRes.json();

      setSubscription(subData);
      setPlans(Array.isArray(plansData) ? plansData : []);
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
    } catch {
      setMessage({ type: "error", text: "Error cargando datos" });
    } finally {
      setLoading(false);
    }
  }

  function formatCardNumber(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPlanId) {
      setMessage({ type: "error", text: "Seleccione un plan" });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const rawCard = cardNumber.replace(/\s/g, "");
    const nameParts = cardName.trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || firstName;

    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlanId,
          cardNumber: rawCard,
          expMonth,
          expYear: expYear.length === 2 ? `20${expYear}` : expYear,
          cvv,
          firstName,
          lastName,
          email,
          phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Error al procesar suscripcion" });
      } else {
        setMessage({ type: "success", text: "Suscripcion activada exitosamente" });
        setCardNumber("");
        setExpMonth("");
        setExpYear("");
        setCvv("");
        setCardName("");
        loadData();
      }
    } catch {
      setMessage({ type: "error", text: "Error de conexion" });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel() {
    if (!confirm("Esta seguro de cancelar su suscripcion? Perdera acceso a las funcionalidades del plan al final del periodo.")) return;
    setCancelling(true);
    setMessage(null);
    try {
      const res = await fetch("/api/subscriptions", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "Error al cancelar" });
      } else {
        setMessage({ type: "success", text: "Suscripcion cancelada" });
        loadData();
      }
    } catch {
      setMessage({ type: "error", text: "Error de conexion" });
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#d4af37]" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Suscripcion</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Administre su plan y metodo de pago
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === "success"
            ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400"
            : "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
        }`}>
          {message.text}
        </div>
      )}

      {/* Active subscription view */}
      {subscription && subscription.estado !== "cancelada" ? (
        <>
          {/* Current plan card */}
          <div className="bg-white dark:bg-[#1a1a2e] rounded-xl border border-gray-200 dark:border-[#d4af37]/20 overflow-hidden">
            <div className="bg-gradient-to-r from-[#1a1a2e] to-[#2a2a4e] px-6 py-4">
              <h2 className="text-lg font-semibold text-[#d4af37]">Plan Actual</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Plan</span>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{subscription.plan.nombre}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Precio Mensual</span>
                    <p className="text-2xl font-bold text-[#d4af37]">${subscription.plan.precio.toFixed(2)} <span className="text-sm font-normal text-gray-500">USD/mes</span></p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Estado</span>
                    <p className="mt-1">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${estadoBadge[subscription.estado] || "bg-gray-100 text-gray-800"}`}>
                        {subscription.estado.charAt(0).toUpperCase() + subscription.estado.slice(1)}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Tarjeta</span>
                    <p className="text-gray-900 dark:text-white font-mono">
                      {subscription.cardType && <span className="text-[#d4af37] font-semibold mr-2">{subscription.cardType}</span>}
                      {subscription.cardDisplayNum || "****"}
                    </p>
                    {subscription.cardHolderName && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{subscription.cardHolderName}</p>
                    )}
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Proximo Cobro</span>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(subscription.proximoCobro).toLocaleDateString("es-PA", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                  </div>
                  {subscription.ultimoCobro && (
                    <div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Ultimo Cobro</span>
                      <p className="text-gray-900 dark:text-white">
                        {new Date(subscription.ultimoCobro).toLocaleDateString("es-PA", { year: "numeric", month: "long", day: "numeric" })}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="px-4 py-2 text-sm font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20 disabled:opacity-50 transition"
                >
                  {cancelling ? "Cancelando..." : "Cancelar Suscripcion"}
                </button>
              </div>
            </div>
          </div>

          {/* Payment history */}
          <div className="bg-white dark:bg-[#1a1a2e] rounded-xl border border-gray-200 dark:border-[#d4af37]/20 overflow-hidden">
            <div className="bg-gradient-to-r from-[#1a1a2e] to-[#2a2a4e] px-6 py-4">
              <h2 className="text-lg font-semibold text-[#d4af37]">Historial de Pagos</h2>
            </div>
            <div className="overflow-x-auto">
              {payments.length === 0 ? (
                <p className="p-6 text-center text-gray-500 dark:text-gray-400">No hay pagos registrados</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Referencia</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Plan</th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Monto</th>
                      <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estado</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <td className="px-6 py-4 font-mono text-xs text-gray-700 dark:text-gray-300">{p.referencia || "-"}</td>
                        <td className="px-6 py-4 text-gray-900 dark:text-white">{p.plan?.nombre || "-"}</td>
                        <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">${p.monto.toFixed(2)}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${paymentEstadoBadge[p.estado] || "bg-gray-100 text-gray-800"}`}>
                            {p.estado}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                          {p.fechaPago
                            ? new Date(p.fechaPago).toLocaleDateString("es-PA", { year: "numeric", month: "short", day: "numeric" })
                            : new Date(p.createdAt).toLocaleDateString("es-PA", { year: "numeric", month: "short", day: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      ) : (
        /* No active subscription — show plan selection + payment form */
        <>
          {/* Plan selection */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Seleccione un Plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`relative text-left p-6 rounded-xl border-2 transition-all ${
                    selectedPlanId === plan.id
                      ? "border-[#d4af37] bg-[#d4af37]/5 shadow-lg shadow-[#d4af37]/10"
                      : "border-gray-200 dark:border-gray-700 hover:border-[#d4af37]/50 bg-white dark:bg-[#1a1a2e]"
                  }`}
                >
                  {plan.recomendado && (
                    <span className="absolute -top-3 left-4 px-3 py-0.5 bg-[#d4af37] text-white text-xs font-bold rounded-full">
                      Recomendado
                    </span>
                  )}
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{plan.nombre}</h3>
                  <p className="mt-2 text-3xl font-bold text-[#d4af37]">
                    ${plan.precio.toFixed(2)}
                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400">/mes</span>
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <svg className="w-4 h-4 text-[#d4af37] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      {plan.limiteUsuarios} usuarios
                    </li>
                    <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <svg className="w-4 h-4 text-[#d4af37] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      {plan.limiteVerificaciones} verificaciones/mes
                    </li>
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <svg className="w-4 h-4 text-[#d4af37] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  {selectedPlanId === plan.id && (
                    <div className="absolute top-3 right-3">
                      <svg className="w-6 h-6 text-[#d4af37]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Payment form */}
          <form onSubmit={handleSubscribe} className="bg-white dark:bg-[#1a1a2e] rounded-xl border border-gray-200 dark:border-[#d4af37]/20 overflow-hidden">
            <div className="bg-gradient-to-r from-[#1a1a2e] to-[#2a2a4e] px-6 py-4">
              <h2 className="text-lg font-semibold text-[#d4af37]">Datos de Pago</h2>
            </div>
            <div className="p-6 space-y-6">
              {/* Card number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Numero de Tarjeta
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="1234 5678 9012 3456"
                  value={formatCardNumber(cardNumber)}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                />
              </div>

              {/* Expiry + CVV */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Mes (MM)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp-month"
                    placeholder="MM"
                    maxLength={2}
                    value={expMonth}
                    onChange={(e) => setExpMonth(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Ano (YY)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp-year"
                    placeholder="YY"
                    maxLength={2}
                    value={expYear}
                    onChange={(e) => setExpYear(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="***"
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                  />
                </div>
              </div>

              {/* Cardholder name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre del Titular
                </label>
                <input
                  type="text"
                  autoComplete="cc-name"
                  placeholder="Como aparece en la tarjeta"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                />
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="correo@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Telefono
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder="+507 6XXX-XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#0f0f23] text-gray-900 dark:text-white focus:ring-2 focus:ring-[#d4af37] focus:border-transparent transition"
                  />
                </div>
              </div>

              {/* Security badges */}
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-xs font-medium">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                  PCI Compliant
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-xs font-medium">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" /></svg>
                  256-bit SSL
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#d4af37]/10 text-[#d4af37] text-xs font-medium">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Datos de tarjeta nunca se almacenan
                </span>
              </div>

              {/* Security notice */}
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-[#0f0f23] border border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Sus datos de tarjeta son procesados directamente por PagueloFacil y nunca se almacenan en nuestros servidores. Solo guardamos un token seguro para cobros futuros.
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting || !selectedPlanId}
                className="w-full py-3 px-6 rounded-lg font-semibold text-white bg-gradient-to-r from-[#d4af37] to-[#b8972e] hover:from-[#c9a432] hover:to-[#a8872a] disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-[#d4af37]/20"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                    Procesando pago...
                  </span>
                ) : (
                  `Suscribirse${selectedPlanId ? ` - $${(plans.find((p) => p.id === selectedPlanId)?.precio || 0).toFixed(2)}/mes` : ""}`
                )}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
