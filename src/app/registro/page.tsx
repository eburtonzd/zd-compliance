"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const TIPOS_SONF = [
  "Abogados",
  "Inmobiliaria",
  "Contadores",
  "Fiduciaria",
  "Casa de Cambio",
  "Remesadora",
  "Zona Libre",
  "Otro",
];

interface PlanOption {
  id: string;
  nombre: string;
  precio: number;
  features: string[];
  recomendado: boolean;
}

interface PlatformSettings {
  registroRequiereAprobacion: boolean;
  registroModoCompleto: boolean;
}

export default function RegistroPage() {
  const [step, setStep] = useState(1);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; requiresApproval?: boolean; error?: string } | null>(null);

  // Dynamic plans
  const [planes, setPlanes] = useState<PlanOption[]>([]);
  const [planId, setPlanId] = useState("");

  // Empresa
  const [empresa, setEmpresa] = useState({
    name: "",
    ruc: "",
    tipo: "",
    email: "",
    telefono: "",
    direccion: "",
    representanteLegal: "",
    representanteCedula: "",
    representanteCargo: "",
    fechaConstitucion: "",
    registroPublico: "",
    actividadEconomica: "",
    personaEnlaceNombre: "",
    personaEnlaceCedula: "",
    personaEnlaceCargo: "",
    personaEnlaceEmail: "",
    personaEnlaceTelefono: "",
  });

  // Admin
  const [admin, setAdmin] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/onboarding/settings")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});

    fetch("/api/planes")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPlanes(data);
          // Default to recommended plan, or first
          const recommended = data.find((p: PlanOption) => p.recomendado);
          setPlanId(recommended ? recommended.id : data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  function validateStep2() {
    const e: Record<string, string> = {};
    if (!empresa.name.trim()) e.name = "Requerido";
    if (!empresa.ruc.trim()) e.ruc = "Requerido";
    if (!empresa.tipo) e.tipo = "Requerido";
    if (!empresa.email.trim()) e.email = "Requerido";
    if (!empresa.telefono.trim()) e.telefono = "Requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep3() {
    const e: Record<string, string> = {};
    if (!admin.nombre.trim()) e.nombre = "Requerido";
    if (!admin.email.trim()) e.email = "Requerido";
    if (!admin.password) e.password = "Requerido";
    else if (admin.password.length < 8) e.password = "Minimo 8 caracteres";
    if (admin.password !== admin.confirmPassword) e.confirmPassword = "Las contrasenas no coinciden";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validateStep3()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, empresa, admin: { nombre: admin.nombre, email: admin.email, password: admin.password } }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setResult({ success: true, requiresApproval: data.requiresApproval });
      } else {
        setResult({ success: false, error: data.error || "Error al registrar" });
      }
    } catch {
      setResult({ success: false, error: "Error de conexion" });
    } finally {
      setLoading(false);
    }
  }

  if (result?.success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#0f0f1a] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          {result.requiresApproval ? (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Registro Enviado</h2>
              <p className="text-gray-600 mb-6">
                Su registro sera revisado por el administrador. Le notificaremos cuando su cuenta sea aprobada.
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Registro Exitoso</h2>
              <p className="text-gray-600 mb-6">
                Su empresa ha sido registrada correctamente. Ya puede iniciar sesion.
              </p>
            </>
          )}
          <Link
            href="/login"
            className="inline-block bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition"
          >
            Ir al Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#0f0f1a] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-2xl w-full">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <img src="/images/logo-vertical.png" alt="ZD Legal Services" className="h-20" />
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8">
          {[
            { num: 1, label: "Plan" },
            { num: 2, label: "Empresa" },
            { num: 3, label: "Cuenta" },
          ].map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    step >= s.num ? "bg-gold-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {step > s.num ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    s.num
                  )}
                </div>
                <span className={`text-sm font-medium hidden sm:inline ${step >= s.num ? "text-gold-600" : "text-gray-400"}`}>
                  {s.label}
                </span>
              </div>
              {i < 2 && <div className={`w-12 sm:w-20 h-0.5 mx-2 ${step > s.num ? "bg-gold-500" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Plan */}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Seleccione su Plan</h2>
            <div className={`grid gap-4 ${planes.length === 1 ? "sm:grid-cols-1 max-w-sm mx-auto" : planes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
              {planes.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlanId(p.id)}
                  className={`relative border-2 rounded-xl p-4 text-left transition ${
                    planId === p.id ? "border-gold-500 bg-gold-50" : "border-gray-200 hover:border-gold-300"
                  }`}
                >
                  {p.recomendado && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold-500 text-white text-xs font-bold px-3 py-0.5 rounded-full">
                      RECOMENDADO
                    </span>
                  )}
                  <h3 className="font-bold text-gray-900 text-lg">{p.nombre}</h3>
                  <div className="mt-1">
                    <span className="text-2xl font-bold text-gold-600">${p.precio}</span>
                    <span className="text-gray-500 text-sm">/mes</span>
                  </div>
                  <ul className="mt-3 space-y-1">
                    {(p.features || []).map((f) => (
                      <li key={f} className="text-sm text-gray-600 flex items-center gap-1">
                        <svg className="w-4 h-4 text-gold-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setStep(2)}
                className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Empresa */}
        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Datos de la Empresa</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField label="Nombre de la empresa *" value={empresa.name} error={errors.name} onChange={(v) => setEmpresa({ ...empresa, name: v })} />
              <InputField label="RUC *" value={empresa.ruc} error={errors.ruc} onChange={(v) => setEmpresa({ ...empresa, ruc: v })} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de SONF *</label>
                <select
                  value={empresa.tipo}
                  onChange={(e) => setEmpresa({ ...empresa, tipo: e.target.value })}
                  className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400 ${
                    errors.tipo ? "border-red-400" : "border-gray-300"
                  }`}
                >
                  <option value="">Seleccione...</option>
                  {TIPOS_SONF.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {errors.tipo && <p className="text-red-500 text-xs mt-1">{errors.tipo}</p>}
              </div>
              <InputField label="Email *" type="email" value={empresa.email} error={errors.email} onChange={(v) => setEmpresa({ ...empresa, email: v })} />
              <InputField label="Telefono *" value={empresa.telefono} error={errors.telefono} onChange={(v) => setEmpresa({ ...empresa, telefono: v })} />
            </div>

            {settings?.registroModoCompleto && (
              <>
                <hr className="my-6 border-gray-200" />
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Datos Adicionales</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField label="Direccion" value={empresa.direccion} onChange={(v) => setEmpresa({ ...empresa, direccion: v })} />
                  <InputField label="Fecha de constitucion" type="date" value={empresa.fechaConstitucion} onChange={(v) => setEmpresa({ ...empresa, fechaConstitucion: v })} />
                  <InputField label="Numero de Registro Publico" value={empresa.registroPublico} onChange={(v) => setEmpresa({ ...empresa, registroPublico: v })} />
                  <InputField label="Actividad economica principal" value={empresa.actividadEconomica} onChange={(v) => setEmpresa({ ...empresa, actividadEconomica: v })} />
                </div>

                <h4 className="text-md font-semibold text-gray-700 mt-6 mb-3">Representante Legal</h4>
                <div className="grid gap-4 sm:grid-cols-3">
                  <InputField label="Nombre" value={empresa.representanteLegal} onChange={(v) => setEmpresa({ ...empresa, representanteLegal: v })} />
                  <InputField label="Cedula" value={empresa.representanteCedula} onChange={(v) => setEmpresa({ ...empresa, representanteCedula: v })} />
                  <InputField label="Cargo" value={empresa.representanteCargo} onChange={(v) => setEmpresa({ ...empresa, representanteCargo: v })} />
                </div>

                <h4 className="text-md font-semibold text-gray-700 mt-6 mb-3">Persona Enlace</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField label="Nombre" value={empresa.personaEnlaceNombre} onChange={(v) => setEmpresa({ ...empresa, personaEnlaceNombre: v })} />
                  <InputField label="Cedula" value={empresa.personaEnlaceCedula} onChange={(v) => setEmpresa({ ...empresa, personaEnlaceCedula: v })} />
                  <InputField label="Cargo" value={empresa.personaEnlaceCargo} onChange={(v) => setEmpresa({ ...empresa, personaEnlaceCargo: v })} />
                  <InputField label="Email" type="email" value={empresa.personaEnlaceEmail} onChange={(v) => setEmpresa({ ...empresa, personaEnlaceEmail: v })} />
                  <InputField label="Telefono" value={empresa.personaEnlaceTelefono} onChange={(v) => setEmpresa({ ...empresa, personaEnlaceTelefono: v })} />
                </div>
              </>
            )}

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => { setErrors({}); setStep(1); }}
                className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Anterior
              </button>
              <button
                onClick={() => { if (validateStep2()) setStep(3); }}
                className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Cuenta Admin */}
        {step === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Cuenta de Administrador</h2>
            <div className="grid gap-4">
              <InputField label="Nombre completo *" value={admin.nombre} error={errors.nombre} onChange={(v) => setAdmin({ ...admin, nombre: v })} />
              <InputField label="Email *" type="email" value={admin.email} error={errors.email} onChange={(v) => setAdmin({ ...admin, email: v })} />
              <InputField label="Contrasena *" type="password" value={admin.password} error={errors.password} onChange={(v) => setAdmin({ ...admin, password: v })} />
              <InputField label="Confirmar contrasena *" type="password" value={admin.confirmPassword} error={errors.confirmPassword} onChange={(v) => setAdmin({ ...admin, confirmPassword: v })} />
            </div>

            <div className="mt-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aceptaTerminos}
                  onChange={(e) => setAceptaTerminos(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-gold-500 focus:ring-gold-400"
                />
                <span className="text-sm text-gray-600">
                  Acepto los{" "}
                  <Link href="/terminos" target="_blank" className="text-gold-600 hover:text-gold-700 underline">
                    Terminos y Condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link href="/privacidad" target="_blank" className="text-gold-600 hover:text-gold-700 underline">
                    Politica de Privacidad
                  </Link>
                </span>
              </label>
            </div>

            {result && !result.success && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {result.error}
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => { setErrors({}); setStep(2); }}
                className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Anterior
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !aceptaTerminos}
                className="bg-gradient-to-r from-gold-500 to-gold-400 text-white px-8 py-3 rounded-lg font-semibold hover:from-gold-600 hover:to-gold-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Registrando..." : "Registrar SONF"}
              </button>
            </div>
          </div>
        )}

        {/* Link back */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Ya tiene una cuenta?{" "}
          <Link href="/login" className="text-gold-600 hover:text-gold-700 font-medium">
            Iniciar sesion
          </Link>
        </p>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  error,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-gold-400 ${
          error ? "border-red-400" : "border-gray-300"
        }`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
