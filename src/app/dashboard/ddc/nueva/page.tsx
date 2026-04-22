"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Script from "next/script";

interface MetaMapConfig {
  clientId: string;
  flowId: string;
  isConfigured: boolean;
}

interface OnboardingSettings {
  metamapObligatorio?: boolean;
}

type ConfigError = null | "module_disabled" | "env_missing" | "network_error";

interface DDCForm {
  nombre: string;
  cedula: string;
  nacionalidad: string;
  fechaNacimiento: string;
  sexo: string;
  lugarNacimiento: string;
  telefono: string;
  email: string;
  direccion: string;
  ocupacion: string;
  pep: boolean;
  origenFondos: string;
  origenFondosDetalle: string;
  propositoRelacion: string;
  actividadEconomica: string;
  ingresosMensuales: string;
  referenciasBancarias: string;
  fuenteRiqueza: string;
  estructuraPropiedad: string;
  frecuenciaMonitoreo: string;
  justificacionRelacion: string;
  nivelRiesgo: string;
}

const emptyForm: DDCForm = {
  nombre: "",
  cedula: "",
  nacionalidad: "",
  fechaNacimiento: "",
  sexo: "",
  lugarNacimiento: "",
  telefono: "",
  email: "",
  direccion: "",
  ocupacion: "",
  pep: false,
  origenFondos: "",
  origenFondosDetalle: "",
  propositoRelacion: "",
  actividadEconomica: "",
  ingresosMensuales: "",
  referenciasBancarias: "",
  fuenteRiqueza: "",
  estructuraPropiedad: "",
  frecuenciaMonitoreo: "",
  justificacionRelacion: "",
  nivelRiesgo: "bajo",
};

export default function NuevaDDCPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tipo, setTipo] = useState("");
  const [ddcId, setDdcId] = useState<string | null>(null);
  const [metamapDone, setMetamapDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<DDCForm>({ ...emptyForm });
  const [extractedFields, setExtractedFields] = useState<Set<string>>(new Set());
  const [config, setConfig] = useState<MetaMapConfig | null>(null);
  const [configError, setConfigError] = useState<ConfigError>(null);
  const [settings, setSettings] = useState<OnboardingSettings | null>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  // Fetch MetaMap config + onboarding settings when entering step 2
  useEffect(() => {
    if (step !== 2) return;

    setConfigError(null);
    setConfig(null);

    // MetaMap config — can fail with 403 (module disabled) or 200 + isConfigured=false (env missing)
    fetch("/api/metamap/config")
      .then(async (r) => {
        if (r.status === 403) {
          setConfigError("module_disabled");
          return;
        }
        if (!r.ok) {
          setConfigError("network_error");
          return;
        }
        const cfg = (await r.json()) as MetaMapConfig;
        setConfig(cfg);
        if (!cfg.isConfigured) setConfigError("env_missing");
      })
      .catch(() => setConfigError("network_error"));

    // Platform settings (registro/metamap flags) — always readable
    fetch("/api/onboarding/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((sett) => {
        if (sett) setSettings(sett);
      })
      .catch(() => {});
  }, [step]);

  const updateField = (field: keyof DDCForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900 transition ${
      extractedFields.has(field)
        ? "border-green-400 bg-green-50"
        : "border-gray-300"
    }`;

  // Step 1: Create DDC record
  const handleCreateDDC = async () => {
    if (!tipo) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/ddc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo }),
      });
      if (!res.ok) {
        const err = await res.json();
        setErrorMsg(err.error || "Error al crear DDC");
        setLoading(false);
        return;
      }
      const data = await res.json();
      setDdcId(data.id);
      setStep(2);
    } catch {
      setErrorMsg("Error de conexi\u00f3n");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: MetaMap polling
  const startPolling = useCallback(
    (verificationId: string) => {
      stopPolling();
      let attempts = 0;
      const maxAttempts = 60;
      pollingRef.current = setInterval(async () => {
        attempts++;
        try {
          const res = await fetch(`/api/metamap/poll?id=${verificationId}`);
          const data = await res.json();
          if (data && data.updated && data.status !== "pending") {
            stopPolling();
            // Fetch the verification data
            const vRes = await fetch(`/api/metamap/status`);
            const vData = await vRes.json();
            const verifications = vData.verifications || [];
            const latest = verifications.find(
              (v: { id: string }) => v.id === verificationId
            );
            if (latest?.extractedData) {
              try {
                const extracted = JSON.parse(latest.extractedData);
                const newFields = new Set(extractedFields);
                const updates: Partial<DDCForm> = {};
                if (extracted.fullName) {
                  updates.nombre = extracted.fullName;
                  newFields.add("nombre");
                }
                if (extracted.documentNumber) {
                  updates.cedula = extracted.documentNumber;
                  newFields.add("cedula");
                }
                if (extracted.nationality) {
                  updates.nacionalidad = extracted.nationality;
                  newFields.add("nacionalidad");
                }
                if (extracted.dateOfBirth) {
                  updates.fechaNacimiento = extracted.dateOfBirth;
                  newFields.add("fechaNacimiento");
                }
                if (extracted.sex || extracted.gender) {
                  updates.sexo = (extracted.sex || extracted.gender) === "M" || (extracted.sex || extracted.gender)?.toLowerCase() === "masculino" ? "M" : "F";
                  newFields.add("sexo");
                }
                setForm((prev) => ({ ...prev, ...updates }));
                setExtractedFields(newFields);
                // Save MetaMap data to DDC
                if (ddcId) {
                  await fetch(`/api/ddc/${ddcId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      metamapVerificationId: latest.verificationId,
                      metamapIdentityId: latest.identityId,
                      metamapStatus: latest.status,
                      metamapExtractedData: latest.extractedData,
                      selfieUrl: extracted.selfieUrl || null,
                      documentoFrenteUrl: extracted.documentFrontUrl || null,
                      documentoReversoUrl: extracted.documentBackUrl || null,
                      facematchScore: extracted.facematchScore || null,
                      facematchStatus: extracted.facematchStatus || null,
                      watchlistData: extracted.watchlistData ? JSON.stringify(extracted.watchlistData) : null,
                      watchlistHits: extracted.watchlistHits || 0,
                      watchlistsChecked: extracted.watchlistsChecked || 0,
                      ...updates,
                    }),
                  });
                }
              } catch {
                /* parse error */
              }
            }
            setMetamapDone(true);
            setTimeout(() => setStep(3), 1500);
          }
        } catch {
          /* ignore */
        }
        if (attempts >= maxAttempts) {
          stopPolling();
          setMetamapDone(true);
          setStep(3);
        }
      }, 5000);
    },
    [ddcId, extractedFields, stopPolling]
  );

  const startMetaMap = async () => {
    if (!config?.isConfigured) return;
    setLoading(true);
    try {
      const res = await fetch("/api/metamap/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: form.nombre, cedula: form.cedula }),
      });
      if (!res.ok) {
        const err = await res.json();
        setErrorMsg(err.error || "Error al iniciar verificaci\u00f3n");
        setLoading(false);
        return;
      }
      const data = await res.json();
      const btn = document.querySelector("metamap-button");
      if (btn) (btn as HTMLElement).click();
      startPolling(data.verificationId);
    } catch {
      setErrorMsg("Error de conexi\u00f3n");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Save
  const saveForm = async (complete: boolean) => {
    if (!ddcId) return;
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const body: Record<string, unknown> = {
        nombre: form.nombre,
        cedula: form.cedula,
        nacionalidad: form.nacionalidad,
        fechaNacimiento: form.fechaNacimiento,
        sexo: form.sexo,
        lugarNacimiento: form.lugarNacimiento,
        telefono: form.telefono,
        email: form.email,
        direccion: form.direccion,
        ocupacion: form.ocupacion,
        pep: form.pep,
      };
      if (tipo === "estandar" || tipo === "reforzada") {
        body.origenFondos = form.origenFondos;
        body.origenFondosDetalle = form.origenFondosDetalle;
        body.propositoRelacion = form.propositoRelacion;
        body.actividadEconomica = form.actividadEconomica;
        body.ingresosMensuales = form.ingresosMensuales;
        body.referenciasBancarias = form.referenciasBancarias;
      }
      if (tipo === "reforzada") {
        body.fuenteRiqueza = form.fuenteRiqueza;
        body.estructuraPropiedad = form.estructuraPropiedad;
        body.frecuenciaMonitoreo = form.frecuenciaMonitoreo;
        body.justificacionRelacion = form.justificacionRelacion;
        body.nivelRiesgo = form.nivelRiesgo;
      }

      const putRes = await fetch(`/api/ddc/${ddcId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!putRes.ok) {
        const err = await putRes.json();
        setErrorMsg(err.error || "Error al guardar");
        setLoading(false);
        return;
      }

      if (complete) {
        const completeRes = await fetch(`/api/ddc/${ddcId}/complete`, {
          method: "POST",
        });
        if (!completeRes.ok) {
          const err = await completeRes.json();
          setErrorMsg(
            err.error +
              (err.fields ? `: ${err.fields.join(", ")}` : "")
          );
          setLoading(false);
          return;
        }
        router.push("/dashboard/ddc");
      } else {
        setSuccessMsg("Borrador guardado exitosamente");
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch {
      setErrorMsg("Error de conexi\u00f3n");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (ddcId) {
      await fetch(`/api/ddc/${ddcId}`, { method: "DELETE" });
    }
    router.push("/dashboard/ddc");
  };

  // Step indicator
  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((s, i) => (
        <div key={s} className="flex items-center">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition ${
              step > s
                ? "bg-green-500 text-white"
                : step === s
                ? "bg-gold-500 text-white"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            {step > s ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              s
            )}
          </div>
          {i < 2 && (
            <div
              className={`w-16 sm:w-24 h-1 mx-1 rounded ${
                step > s ? "bg-green-500" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <Script
        src="https://web-button.metamap.com/button.js"
        onLoad={() => setSdkLoaded(true)}
        strategy="lazyOnload"
      />

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Nueva DDC</h1>
        <p className="text-gray-500 mt-1">
          Debida Diligencia del Cliente seg&uacute;n Ley 23/2015
        </p>
      </div>

      <StepIndicator />

      {errorMsg && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          {errorMsg}
          <button onClick={() => setErrorMsg("")} className="ml-2 font-medium hover:text-red-900">
            Cerrar
          </button>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700">
          {successMsg}
        </div>
      )}

      {/* STEP 1: Select DDC Type */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Seleccione el tipo de DDC
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setTipo("simplificada")}
              className={`text-left p-5 rounded-xl border-2 transition ${
                tipo === "simplificada"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">Simplificada</h3>
              <p className="text-sm text-gray-500 mt-1">
                Para clientes de bajo riesgo. Datos b&aacute;sicos de identificaci&oacute;n y contacto.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTipo("estandar")}
              className={`text-left p-5 rounded-xl border-2 transition ${
                tipo === "estandar"
                  ? "border-yellow-500 bg-yellow-50"
                  : "border-gray-200 hover:border-yellow-300"
              }`}
            >
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">Est&aacute;ndar</h3>
              <p className="text-sm text-gray-500 mt-1">
                Para clientes de riesgo normal. Incluye origen de fondos y prop&oacute;sito de relaci&oacute;n.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTipo("reforzada")}
              className={`text-left p-5 rounded-xl border-2 transition ${
                tipo === "reforzada"
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200 hover:border-red-300"
              }`}
            >
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">Reforzada</h3>
              <p className="text-sm text-gray-500 mt-1">
                Para clientes de alto riesgo, PEP o con alertas. Requiere aprobaci&oacute;n del Oficial de Cumplimiento.
              </p>
            </button>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleCreateDDC}
              disabled={!tipo || loading}
              className="bg-gold-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-gold-600 transition disabled:opacity-50"
            >
              {loading ? "Creando..." : "Siguiente"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: MetaMap Verification */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Verificaci&oacute;n de Identidad
          </h2>

          {configError === "module_disabled" ? (
            <div className="bg-red-50 border border-red-300 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-red-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                </svg>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-800">Verificaci&oacute;n de Identidad deshabilitada</h3>
                  <p className="text-sm text-red-700 mt-1">
                    El m&oacute;dulo <strong>Verificaci&oacute;n de Identidad</strong> fue desactivado por el administrador de la plataforma.
                    {settings?.metamapObligatorio
                      ? " Como MetaMap es obligatorio para completar DDCs, no podr&aacute;s continuar hasta que el super administrador reactive el m&oacute;dulo desde /admin/configuracion."
                      : " Puedes continuar sin verificaci&oacute;n de identidad."}
                  </p>
                  {!settings?.metamapObligatorio && (
                    <button
                      onClick={() => setStep(3)}
                      className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition text-sm"
                    >
                      Continuar sin verificaci&oacute;n
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : configError === "network_error" ? (
            <div className="bg-orange-50 border border-orange-300 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="font-semibold text-orange-800">Error al cargar configuraci&oacute;n de MetaMap</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    No se pudo contactar el servidor. Revisa tu conexi&oacute;n y recarga la p&aacute;gina.
                  </p>
                </div>
              </div>
            </div>
          ) : config?.isConfigured ? (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
              {/* Hidden MetaMap button */}
              <div style={{ position: "fixed", top: -9999, left: -9999 }}>
                {/* @ts-expect-error MetaMap custom element */}
                <metamap-button
                  clientid={config.clientId}
                  flowId={config.flowId}
                  metadata={JSON.stringify({
                    userId: session?.user?.id || "",
                    ddcId: ddcId || "",
                  })}
                />
              </div>

              {metamapDone ? (
                <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-green-800">Verificaci&oacute;n completada</p>
                    <p className="text-xs text-green-600">Los datos extra&iacute;dos se usar&aacute;n en el formulario.</p>
                  </div>
                </div>
              ) : pollingRef.current ? (
                <div className="flex items-center gap-3 p-4 bg-gold-50 border border-gold-200 rounded-lg">
                  <svg className="w-5 h-5 text-gold-600 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-gold-800">Esperando resultados de MetaMap...</p>
                    <p className="text-xs text-gold-600">Complete la verificaci&oacute;n en la ventana abierta.</p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 mb-4">
                    Verifique la identidad del cliente mediante MetaMap antes de continuar.
                  </p>
                  <button
                    onClick={startMetaMap}
                    disabled={loading}
                    className="bg-gold-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold-600 transition disabled:opacity-50 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Iniciar Verificaci&oacute;n MetaMap
                  </button>
                </div>
              )}
            </div>
          ) : configError === "env_missing" && settings?.metamapObligatorio ? (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-6 mb-6">
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <h3 className="font-semibold text-amber-800">MetaMap es obligatorio pero no est&aacute; configurado</h3>
                  <p className="text-sm text-amber-700 mt-1">
                    Faltan las variables de entorno <code className="bg-amber-100 px-1 rounded">METAMAP_CLIENT_ID</code> y{" "}
                    <code className="bg-amber-100 px-1 rounded">METAMAP_FLOW_ID</code>. Agr&eacute;galas al archivo{" "}
                    <code className="bg-amber-100 px-1 rounded">.env</code> y reinicia el servidor, o desactiva la
                    obligatoriedad de MetaMap en <strong>/admin/configuracion</strong>.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
              <p className="text-gray-600 mb-4">
                La verificaci&oacute;n de identidad no est&aacute; configurada o no es obligatoria.
              </p>
              <button
                onClick={() => setStep(3)}
                className="bg-gold-500 text-white px-6 py-2 rounded-lg font-medium hover:bg-gold-600 transition"
              >
                Continuar sin verificaci&oacute;n de identidad
              </button>
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Anterior
            </button>
            {!settings?.metamapObligatorio && !metamapDone && (
              <button
                onClick={() => setStep(3)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                Omitir
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Form */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Datos de Identificacion */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Datos de Identificaci&oacute;n
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo *</label>
                <input value={form.nombre} onChange={(e) => updateField("nombre", e.target.value)} required className={inputClass("nombre")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">C&eacute;dula / Pasaporte *</label>
                <input value={form.cedula} onChange={(e) => updateField("cedula", e.target.value)} required className={inputClass("cedula")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nacionalidad</label>
                <input value={form.nacionalidad} onChange={(e) => updateField("nacionalidad", e.target.value)} className={inputClass("nacionalidad")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
                <input type="date" value={form.fechaNacimiento} onChange={(e) => updateField("fechaNacimiento", e.target.value)} className={inputClass("fechaNacimiento")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label>
                <select value={form.sexo} onChange={(e) => updateField("sexo", e.target.value)} className={inputClass("sexo")}>
                  <option value="">Seleccionar</option>
                  <option value="M">Masculino</option>
                  <option value="F">Femenino</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lugar de Nacimiento</label>
                <input value={form.lugarNacimiento} onChange={(e) => updateField("lugarNacimiento", e.target.value)} className={inputClass("lugarNacimiento")} />
              </div>
            </div>
          </div>

          {/* Datos de Contacto */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Datos de Contacto
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tel&eacute;fono *</label>
                <input value={form.telefono} onChange={(e) => updateField("telefono", e.target.value)} required className={inputClass("telefono")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electr&oacute;nico</label>
                <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass("email")} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Direcci&oacute;n</label>
                <input value={form.direccion} onChange={(e) => updateField("direccion", e.target.value)} className={inputClass("direccion")} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ocupaci&oacute;n</label>
                <input value={form.ocupacion} onChange={(e) => updateField("ocupacion", e.target.value)} className={inputClass("ocupacion")} />
              </div>
            </div>
          </div>

          {/* Compliance */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Compliance</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Persona Expuesta Pol&iacute;ticamente (PEP)</label>
                <select
                  value={form.pep ? "true" : "false"}
                  onChange={(e) => updateField("pep", e.target.value === "true")}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900"
                >
                  <option value="false">No</option>
                  <option value="true">S&iacute;</option>
                </select>
              </div>
            </div>
          </div>

          {/* Estandar: Informacion Financiera */}
          {(tipo === "estandar" || tipo === "reforzada") && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Informaci&oacute;n Financiera
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Origen de Fondos</label>
                  <select value={form.origenFondos} onChange={(e) => updateField("origenFondos", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900">
                    <option value="">Seleccionar</option>
                    <option value="Salario">Salario</option>
                    <option value="Negocio Propio">Negocio Propio</option>
                    <option value="Herencia">Herencia</option>
                    <option value="Inversiones">Inversiones</option>
                    <option value="Venta de Inmueble">Venta de Inmueble</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ingresos Mensuales</label>
                  <select value={form.ingresosMensuales} onChange={(e) => updateField("ingresosMensuales", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900">
                    <option value="">Seleccionar</option>
                    <option value="Menos de $1,000">Menos de $1,000</option>
                    <option value="$1,000-$5,000">$1,000-$5,000</option>
                    <option value="$5,000-$10,000">$5,000-$10,000</option>
                    <option value="$10,000-$25,000">$10,000-$25,000</option>
                    <option value="M&aacute;s de $25,000">M&aacute;s de $25,000</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Detalle de Origen de Fondos</label>
                  <textarea value={form.origenFondosDetalle} onChange={(e) => updateField("origenFondosDetalle", e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prop&oacute;sito de la Relaci&oacute;n</label>
                  <textarea value={form.propositoRelacion} onChange={(e) => updateField("propositoRelacion", e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Actividad Econ&oacute;mica</label>
                  <input value={form.actividadEconomica} onChange={(e) => updateField("actividadEconomica", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Referencias Bancarias</label>
                  <textarea value={form.referenciasBancarias} onChange={(e) => updateField("referenciasBancarias", e.target.value)} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
              </div>
            </div>
          )}

          {/* Reforzada: EDD */}
          {tipo === "reforzada" && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Debida Diligencia Reforzada
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fuente de Riqueza</label>
                  <textarea value={form.fuenteRiqueza} onChange={(e) => updateField("fuenteRiqueza", e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estructura de Propiedad</label>
                  <textarea value={form.estructuraPropiedad} onChange={(e) => updateField("estructuraPropiedad", e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frecuencia de Monitoreo</label>
                  <select value={form.frecuenciaMonitoreo} onChange={(e) => updateField("frecuenciaMonitoreo", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900">
                    <option value="">Seleccionar</option>
                    <option value="mensual">Mensual</option>
                    <option value="trimestral">Trimestral</option>
                    <option value="semestral">Semestral</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nivel de Riesgo</label>
                  <select value={form.nivelRiesgo} onChange={(e) => updateField("nivelRiesgo", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900">
                    <option value="bajo">Bajo</option>
                    <option value="medio">Medio</option>
                    <option value="alto">Alto</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Justificaci&oacute;n de la Relaci&oacute;n</label>
                  <textarea value={form.justificacionRelacion} onChange={(e) => updateField("justificacionRelacion", e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900" />
                </div>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2 border border-red-300 rounded-lg text-red-700 hover:bg-red-50 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => saveForm(false)}
              disabled={loading}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
            >
              {loading ? "Guardando..." : "Guardar Borrador"}
            </button>
            <button
              type="button"
              onClick={() => saveForm(true)}
              disabled={loading}
              className="px-6 py-2 bg-gold-500 text-white rounded-lg font-medium hover:bg-gold-600 transition disabled:opacity-50"
            >
              {loading ? "Completando..." : "Completar DDC"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
