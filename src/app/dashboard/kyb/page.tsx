"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import Script from "next/script";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface MetaMapConfig {
  clientId: string;
  flowId: string;
  isConfigured: boolean;
}

interface Verification {
  id: string;
  identityId: string | null;
  verificationId: string | null;
  status: string;
  documentType: string | null;
  extractedData: string | null;
  dashboardUrl: string | null;
  createdAt: string;
  company: { nombre: string; ruc: string } | null;
}

function getStatusBadge(status: string) {
  const styles: Record<string, { bg: string; label: string }> = {
    pending: { bg: "bg-yellow-100 text-yellow-800", label: "Pendiente" },
    processing: { bg: "bg-blue-100 text-gold-800", label: "Procesando" },
    verified: { bg: "bg-green-100 text-green-800", label: "Verificado" },
    reviewNeeded: { bg: "bg-orange-100 text-orange-800", label: "Requiere Revision" },
    rejected: { bg: "bg-red-100 text-red-800", label: "Rechazado" },
  };
  const s = styles[status] || styles.pending;
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.bg}`}>{s.label}</span>;
}

export default function KYBPage() {
  const { data: session } = useSession();
  const [config, setConfig] = useState<MetaMapConfig | null>(null);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [loading, setLoading] = useState(true);
  const [flowState, setFlowState] = useState<"idle" | "sdk_open" | "processing" | "done">("idle");
  const [doneStatus, setDoneStatus] = useState<"verified" | "reviewNeeded" | "rejected" | null>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [currentVerificationId, setCurrentVerificationId] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [form, setForm] = useState({ nombreEmpresa: "", ruc: "", representanteLegal: "" });

  const fetchData = useCallback(() => {
    Promise.all([
      fetch("/api/metamap-business/config").then((r) => r.json()),
      fetch("/api/metamap-business/status").then((r) => r.json()),
    ]).then(([configData, statusData]) => {
      setConfig(configData);
      setVerifications(statusData.verifications || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, []);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) { clearInterval(pollingRef.current); pollingRef.current = null; }
  }, []);

  // Poll checks our DB -- the webhook will update it when MetaMap sends verification_completed
  const startPolling = useCallback((verificationId: string) => {
    stopPolling();
    let attempts = 0;
    const maxAttempts = 60; // 5 minutes at 5s intervals

    console.log("[KYB-FRONTEND] Polling started for DB id:", verificationId);
    pollingRef.current = setInterval(async () => {
      attempts++;
      console.log("[KYB-FRONTEND] Poll attempt", attempts, "for id:", verificationId);
      try {
        const res = await fetch(`/api/metamap-business/poll?id=${verificationId}`);
        const data = await res.json();
        console.log("[KYB-FRONTEND] Poll response:", data.status, "updated:", data.updated);
        if (data && data.updated && data.status !== "pending") {
          stopPolling();
          setDoneStatus(data.status as "verified" | "reviewNeeded" | "rejected");
          setFlowState("done");
          setCurrentVerificationId(null);
          fetchData();
        }
      } catch { /* ignore */ }

      if (attempts >= maxAttempts) {
        stopPolling();
        setDoneStatus(null);
        setFlowState("done");
        setCurrentVerificationId(null);
        fetchData();
      }
    }, 5000);
  }, [fetchData, stopPolling]);

  // Start verification: create DB record -> open SDK -> start polling immediately
  const startVerification = async () => {
    if (!config?.isConfigured) return;
    setFlowState("processing");

    try {
      const res = await fetch("/api/metamap-business/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombreEmpresa: form.nombreEmpresa, ruc: form.ruc, representanteLegal: form.representanteLegal }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Error al iniciar verificacion");
        setFlowState("idle");
        return;
      }

      const data = await res.json();
      console.log("[KYB-FRONTEND] Created DB record:", data.verificationId);
      setCurrentVerificationId(data.verificationId);

      // Open MetaMap SDK
      const btn = document.querySelector("metamap-button");
      if (btn) {
        (btn as HTMLElement).click();
      }

      // Start polling immediately -- waits for webhook to update the DB
      console.log("[KYB-FRONTEND] Polling started, waiting for webhook...");
      startPolling(data.verificationId);
    } catch {
      setFlowState("idle");
    }
  };

  const handleCancel = () => {
    stopPolling();
    setFlowState("idle");
    setCurrentVerificationId(null);
    fetchData();
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto">
      <Script
        src="https://web-button.metamap.com/button.js"
        onLoad={() => setSdkLoaded(true)}
        strategy="lazyOnload"
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Verificacion de Empresa - MetaMap</h1>
        <p className="text-gray-500 mt-1">Verificacion de empresas con estructura corporativa y screening AML</p>
      </div>

      {!config?.isConfigured && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="font-semibold text-amber-800">MetaMap no configurado</h3>
              <p className="text-sm text-amber-700 mt-1">Configure las credenciales en <code className="bg-amber-100 px-1 rounded">.env</code></p>
            </div>
          </div>
        </div>
      )}

      {/* New Verification */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Nueva Verificacion de Empresa</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la Empresa</label>
            <input value={form.nombreEmpresa} onChange={(e) => setForm({ ...form, nombreEmpresa: e.target.value })} placeholder="Empresa S.A." disabled={flowState !== "idle" && flowState !== "done"} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900 disabled:bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RUC</label>
            <input value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} placeholder="155123456-2-2024 DV12" disabled={flowState !== "idle" && flowState !== "done"} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900 disabled:bg-gray-50" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Representante Legal</label>
            <input value={form.representanteLegal} onChange={(e) => setForm({ ...form, representanteLegal: e.target.value })} placeholder="Nombre del representante" disabled={flowState !== "idle" && flowState !== "done"} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 outline-none text-gray-900 disabled:bg-gray-50" />
          </div>
        </div>

        {/* Processing - waiting for webhook */}
        {flowState === "processing" && (
          <div className="mb-4 bg-gold-50 border border-gold-200 rounded-lg p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-gold-600 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-gold-800">Esperando resultados de MetaMap...</p>
              <p className="text-xs text-gold-600 mt-0.5">El webhook de MetaMap enviara los resultados automaticamente.</p>
            </div>
          </div>
        )}

        {flowState === "done" && doneStatus === "verified" && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-green-800">Verificacion completada exitosamente.</p>
              <p className="text-xs text-green-600">La empresa fue verificada. Revise el detalle en el historial.</p>
            </div>
            <button onClick={() => { setFlowState("idle"); setDoneStatus(null); }} className="ml-auto text-green-600 hover:text-green-800 text-sm font-medium">Cerrar</button>
          </div>
        )}

        {flowState === "done" && doneStatus === "reviewNeeded" && (
          <div className="mb-4 bg-orange-50 border border-orange-300 rounded-lg p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-orange-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-orange-800">Verificacion requiere revision manual.</p>
              <p className="text-xs text-orange-600">Uno o mas pasos presentaron inconsistencias.</p>
            </div>
            <button onClick={() => { setFlowState("idle"); setDoneStatus(null); }} className="ml-auto text-orange-600 hover:text-orange-800 text-sm font-medium">Cerrar</button>
          </div>
        )}

        {flowState === "done" && doneStatus === "rejected" && (
          <div className="mb-4 bg-red-50 border border-red-300 rounded-lg p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-800">Verificacion rechazada.</p>
              <p className="text-xs text-red-600">Se detectaron posibles indicios de fraude.</p>
            </div>
            <button onClick={() => { setFlowState("idle"); setDoneStatus(null); }} className="ml-auto text-red-600 hover:text-red-800 text-sm font-medium">Cerrar</button>
          </div>
        )}

        {flowState === "done" && !doneStatus && (
          <div className="mb-4 bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center gap-3">
            <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-gray-700">Tiempo de espera agotado.</p>
              <p className="text-xs text-gray-500">MetaMap aun procesa. Los resultados apareceran al hacer clic en &quot;Actualizar&quot;.</p>
            </div>
            <button onClick={() => { setFlowState("idle"); setDoneStatus(null); }} className="ml-auto text-gray-500 hover:text-gray-700 text-sm font-medium">Cerrar</button>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-4">
          {config?.isConfigured ? (
            <>
              {/* MetaMap button */}
              <div style={{ position: "fixed", top: -9999, left: -9999 }}>
                {/* @ts-expect-error MetaMap custom element */}
                <metamap-button
                  clientid={config.clientId}
                  flowId={config.flowId}
                  metadata={JSON.stringify({
                    userId: session?.user?.id || "",
                    nombreEmpresa: form.nombreEmpresa,
                    ruc: form.ruc,
                    representanteLegal: form.representanteLegal,
                  })}
                />
              </div>

              {(flowState === "idle" || flowState === "done") && (
                <button onClick={startVerification} disabled={!form.nombreEmpresa} className="bg-gold-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold-600 transition disabled:opacity-50 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Iniciar Verificacion de Empresa
                </button>
              )}

              {flowState === "processing" && (
                <button onClick={handleCancel} className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition">Cancelar</button>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-500">Configure las credenciales de MetaMap para habilitar la verificacion.</p>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 bg-gold-100 rounded-lg flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
          </div>
          <h3 className="font-semibold text-gray-900">Verificacion de Empresa</h3>
          <p className="text-sm text-gray-500 mt-1">Valida registros mercantiles y datos corporativos</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
          <h3 className="font-semibold text-gray-900">Estructura Corporativa</h3>
          <p className="text-sm text-gray-500 mt-1">Identifica beneficiarios finales y estructura societaria</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
          </div>
          <h3 className="font-semibold text-gray-900">AML / Watchlist</h3>
          <p className="text-sm text-gray-500 mt-1">Screening contra listas de sanciones y PEP empresariales</p>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">Historial de Verificaciones de Empresas</h3>
          <button onClick={fetchData} className="text-gold-600 hover:text-gold-800 text-sm font-medium flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Actualizar
          </button>
        </div>

        {verifications.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No hay verificaciones realizadas</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Empresa</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">RUC</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Estado</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Fecha</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {verifications.map((v) => {
                  const vData = v.extractedData ? JSON.parse(v.extractedData) : null;
                  const empresa = vData?.companyName || vData?._metadata?.nombreEmpresa || v.company?.nombre || "N/A";
                  const ruc = vData?.ruc || vData?._metadata?.ruc || v.company?.ruc || "N/A";
                  return (
                    <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 font-medium">{empresa}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{ruc}</td>
                      <td className="px-4 py-3">{getStatusBadge(v.status)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(v.createdAt)}</td>
                      <td className="px-4 py-3">
                        {v.extractedData ? (
                          <Link
                            href={`/dashboard/kyb/${v.id}`}
                            className="bg-gold-50 text-gold-600 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-100 transition inline-block"
                          >
                            Ver Detalle
                          </Link>
                        ) : (
                          <span className="text-gray-400 text-sm">Sin datos</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
