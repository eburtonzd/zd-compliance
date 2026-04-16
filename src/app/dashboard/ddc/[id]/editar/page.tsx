"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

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

export default function EditarDDCPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tipo, setTipo] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState<DDCForm>({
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
  });

  useEffect(() => {
    fetch(`/api/ddc/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) {
          if (data.estado !== "borrador" && data.estado !== "en_proceso") {
            router.push(`/dashboard/ddc/${id}`);
            return;
          }
          setTipo(data.tipo);
          setForm({
            nombre: data.nombre || "",
            cedula: data.cedula || "",
            nacionalidad: data.nacionalidad || "",
            fechaNacimiento: data.fechaNacimiento || "",
            sexo: data.sexo || "",
            lugarNacimiento: data.lugarNacimiento || "",
            telefono: data.telefono || "",
            email: data.email || "",
            direccion: data.direccion || "",
            ocupacion: data.ocupacion || "",
            pep: data.pep || false,
            origenFondos: data.origenFondos || "",
            origenFondosDetalle: data.origenFondosDetalle || "",
            propositoRelacion: data.propositoRelacion || "",
            actividadEconomica: data.actividadEconomica || "",
            ingresosMensuales: data.ingresosMensuales || "",
            referenciasBancarias: data.referenciasBancarias || "",
            fuenteRiqueza: data.fuenteRiqueza || "",
            estructuraPropiedad: data.estructuraPropiedad || "",
            frecuenciaMonitoreo: data.frecuenciaMonitoreo || "",
            justificacionRelacion: data.justificacionRelacion || "",
            nivelRiesgo: data.nivelRiesgo || "bajo",
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, router]);

  const updateField = (field: keyof DDCForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900 transition";

  const saveForm = async (complete: boolean) => {
    setSaving(true);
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

      const putRes = await fetch(`/api/ddc/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!putRes.ok) {
        const err = await putRes.json();
        setErrorMsg(err.error || "Error al guardar");
        setSaving(false);
        return;
      }

      if (complete) {
        const completeRes = await fetch(`/api/ddc/${id}/complete`, {
          method: "POST",
        });
        if (!completeRes.ok) {
          const err = await completeRes.json();
          setErrorMsg(
            err.error + (err.fields ? `: ${err.fields.join(", ")}` : "")
          );
          setSaving(false);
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
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    await fetch(`/api/ddc/${id}`, { method: "DELETE" });
    router.push("/dashboard/ddc");
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <Link href="/dashboard/ddc" className="text-gold-600 hover:text-gold-800 text-sm font-medium mb-4 inline-flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Volver a DDC
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar DDC - {tipo.charAt(0).toUpperCase() + tipo.slice(1)}</h1>
        <p className="text-gray-500 mt-1">Continuar editando el borrador de DDC</p>
      </div>

      {errorMsg && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          {errorMsg}
          <button onClick={() => setErrorMsg("")} className="ml-2 font-medium hover:text-red-900">Cerrar</button>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700">
          {successMsg}
        </div>
      )}

      <div className="space-y-6">
        {/* Datos de Identificacion */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos de Identificaci&oacute;n</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo *</label>
              <input value={form.nombre} onChange={(e) => updateField("nombre", e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">C&eacute;dula / Pasaporte *</label>
              <input value={form.cedula} onChange={(e) => updateField("cedula", e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nacionalidad</label>
              <input value={form.nacionalidad} onChange={(e) => updateField("nacionalidad", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Nacimiento</label>
              <input type="date" value={form.fechaNacimiento} onChange={(e) => updateField("fechaNacimiento", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sexo</label>
              <select value={form.sexo} onChange={(e) => updateField("sexo", e.target.value)} className={inputClass}>
                <option value="">Seleccionar</option>
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lugar de Nacimiento</label>
              <input value={form.lugarNacimiento} onChange={(e) => updateField("lugarNacimiento", e.target.value)} className={inputClass} />
            </div>
          </div>
        </div>

        {/* Datos de Contacto */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Datos de Contacto</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tel&eacute;fono *</label>
              <input value={form.telefono} onChange={(e) => updateField("telefono", e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electr&oacute;nico</label>
              <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Direcci&oacute;n</label>
              <input value={form.direccion} onChange={(e) => updateField("direccion", e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ocupaci&oacute;n</label>
              <input value={form.ocupacion} onChange={(e) => updateField("ocupacion", e.target.value)} className={inputClass} />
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
                className={inputClass}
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
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Informaci&oacute;n Financiera</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Origen de Fondos</label>
                <select value={form.origenFondos} onChange={(e) => updateField("origenFondos", e.target.value)} className={inputClass}>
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
                <select value={form.ingresosMensuales} onChange={(e) => updateField("ingresosMensuales", e.target.value)} className={inputClass}>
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
                <textarea value={form.origenFondosDetalle} onChange={(e) => updateField("origenFondosDetalle", e.target.value)} rows={3} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Prop&oacute;sito de la Relaci&oacute;n</label>
                <textarea value={form.propositoRelacion} onChange={(e) => updateField("propositoRelacion", e.target.value)} rows={3} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Actividad Econ&oacute;mica</label>
                <input value={form.actividadEconomica} onChange={(e) => updateField("actividadEconomica", e.target.value)} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Referencias Bancarias</label>
                <textarea value={form.referenciasBancarias} onChange={(e) => updateField("referenciasBancarias", e.target.value)} rows={2} className={inputClass} />
              </div>
            </div>
          </div>
        )}

        {/* Reforzada: EDD */}
        {tipo === "reforzada" && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Debida Diligencia Reforzada</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Fuente de Riqueza</label>
                <textarea value={form.fuenteRiqueza} onChange={(e) => updateField("fuenteRiqueza", e.target.value)} rows={3} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Estructura de Propiedad</label>
                <textarea value={form.estructuraPropiedad} onChange={(e) => updateField("estructuraPropiedad", e.target.value)} rows={3} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frecuencia de Monitoreo</label>
                <select value={form.frecuenciaMonitoreo} onChange={(e) => updateField("frecuenciaMonitoreo", e.target.value)} className={inputClass}>
                  <option value="">Seleccionar</option>
                  <option value="mensual">Mensual</option>
                  <option value="trimestral">Trimestral</option>
                  <option value="semestral">Semestral</option>
                  <option value="anual">Anual</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nivel de Riesgo</label>
                <select value={form.nivelRiesgo} onChange={(e) => updateField("nivelRiesgo", e.target.value)} className={inputClass}>
                  <option value="bajo">Bajo</option>
                  <option value="medio">Medio</option>
                  <option value="alto">Alto</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Justificaci&oacute;n de la Relaci&oacute;n</label>
                <textarea value={form.justificacionRelacion} onChange={(e) => updateField("justificacionRelacion", e.target.value)} rows={3} className={inputClass} />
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
            disabled={saving}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar Borrador"}
          </button>
          <button
            type="button"
            onClick={() => saveForm(true)}
            disabled={saving}
            className="px-6 py-2 bg-gold-500 text-white rounded-lg font-medium hover:bg-gold-600 transition disabled:opacity-50"
          >
            {saving ? "Completando..." : "Completar DDC"}
          </button>
        </div>
      </div>
    </div>
  );
}
