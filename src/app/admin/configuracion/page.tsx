"use client";

import { useState, useEffect } from "react";
import { TOGGLEABLE_MODULES } from "@/lib/rbac";

interface PlatformSettings {
  registroRequiereAprobacion: boolean;
  registroModoCompleto: boolean;
  metamapObligatorio: boolean;
  disabledModules: string; // JSON array string from DB
}

export default function ConfiguracionPage() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [disabledSet, setDisabledSet] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/onboarding/settings")
      .then((r) => r.json())
      .then((data: PlatformSettings) => {
        setSettings(data);
        try {
          const arr = data.disabledModules ? JSON.parse(data.disabledModules) : [];
          setDisabledSet(new Set(Array.isArray(arr) ? arr : []));
        } catch {
          setDisabledSet(new Set());
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function updateSetting(
    key: "registroRequiereAprobacion" | "registroModoCompleto" | "metamapObligatorio",
    value: boolean
  ) {
    if (!settings) return;
    setSaving(true);
    const previous = settings;
    setSettings({ ...settings, [key]: value });

    try {
      const res = await fetch("/api/onboarding/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      if (res.ok) {
        setToast("Configuración guardada");
        setTimeout(() => setToast(""), 3000);
      } else {
        setSettings(previous);
        setToast("Error al guardar");
        setTimeout(() => setToast(""), 3000);
      }
    } catch {
      setSettings(previous);
      setToast("Error de conexión");
      setTimeout(() => setToast(""), 3000);
    } finally {
      setSaving(false);
    }
  }

  async function toggleModule(moduleCode: string, enabled: boolean) {
    // enabled=true means "module is active" → NOT in disabledModules
    // enabled=false means "module is disabled" → add to disabledModules
    const previous = new Set(disabledSet);
    const next = new Set(disabledSet);
    if (enabled) {
      next.delete(moduleCode);
    } else {
      next.add(moduleCode);
    }
    setDisabledSet(next);
    setSaving(true);

    try {
      const res = await fetch("/api/onboarding/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disabledModules: Array.from(next) }),
      });
      if (res.ok) {
        setToast(
          enabled
            ? "Módulo activado en toda la plataforma"
            : "Módulo desactivado en toda la plataforma"
        );
        setTimeout(() => setToast(""), 3000);
      } else {
        setDisabledSet(previous);
        setToast("Error al guardar");
        setTimeout(() => setToast(""), 3000);
      }
    } catch {
      setDisabledSet(previous);
      setToast("Error de conexión");
      setTimeout(() => setToast(""), 3000);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-500" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Configuración de Plataforma</h1>

      {toast && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {toast}
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">General</h2>
        <div className="space-y-4">
          <ToggleCard
            title="Registro requiere aprobación"
            description="Cuando está activado, los nuevos SONF quedan inactivos hasta que un administrador los apruebe."
            checked={settings?.registroRequiereAprobacion ?? false}
            disabled={saving}
            onChange={(v) => updateSetting("registroRequiereAprobacion", v)}
          />
          <ToggleCard
            title="Formulario de registro completo"
            description="Cuando está activado, el formulario de registro incluye datos legales, representante legal y persona enlace. Por defecto sólo pide datos básicos."
            checked={settings?.registroModoCompleto ?? false}
            disabled={saving}
            onChange={(v) => updateSetting("registroModoCompleto", v)}
          />
          <ToggleCard
            title="MetaMap obligatorio para DDC"
            description="Cuando está activado, toda nueva DDC requiere verificación de identidad vía MetaMap antes de completarse."
            checked={settings?.metamapObligatorio ?? false}
            disabled={saving}
            onChange={(v) => updateSetting("metamapObligatorio", v)}
          />
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Módulos de la plataforma</h2>
        <p className="text-sm text-gray-500 mb-3">
          Desactivar un módulo lo oculta de los menús y bloquea sus APIs para todos los tenants, independientemente de su plan o rol. Los cambios se aplican en menos de 30 segundos.
        </p>
        <div className="space-y-4">
          {TOGGLEABLE_MODULES.map((mod) => (
            <ToggleCard
              key={mod.value}
              title={mod.label}
              description={mod.description}
              checked={!disabledSet.has(mod.value)}
              disabled={saving}
              onChange={(v) => toggleModule(mod.value, v)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function ToggleCard({
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start justify-between gap-4">
      <div>
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2 ${
          checked ? "bg-gold-500" : "bg-gray-300"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
