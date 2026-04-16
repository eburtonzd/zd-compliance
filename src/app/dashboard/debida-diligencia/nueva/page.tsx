"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Tesseract from "tesseract.js";

interface FormData {
  nombre: string;
  cedula: string;
  nacionalidad: string;
  direccion: string;
  telefono: string;
  email: string;
  ocupacion: string;
  pep: string;
  origenFondos: string;
  observaciones: string;
}

function parseCedulaText(text: string): Partial<FormData> {
  const result: Partial<FormData> = {};
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const fullText = lines.join(" ");

  // --- Cédula panameña patterns ---
  // Número de cédula: formatos como 8-123-4567, PE-123-4567, E-8-12345, N-12-345
  const cedulaPatterns = [
    /\b(\d{1,2}-\d{1,4}-\d{1,6})\b/,
    /\b([PEpe]{1,2}-\d{1,4}-\d{1,6})\b/,
    /\b([NEne]-\d{1,2}-\d{1,6})\b/,
    /\b(CEDULA|CÉDULA|No\.?|NUM\.?)[:\s]*([A-Z0-9]+-[0-9]+-[0-9]+)/i,
  ];

  for (const pattern of cedulaPatterns) {
    const match = fullText.match(pattern);
    if (match) {
      result.cedula = match[2] || match[1];
      break;
    }
  }

  // --- Nombre ---
  // Look for APELLIDO(S) NOMBRE(S) or labels like NOMBRE, APELLIDO
  const nombrePatterns = [
    /(?:NOMBRE|NAMES?)[:\s]+([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i,
    /(?:APELLIDO|SURNAME|LAST\s*NAME)[:\s]+([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]+)/i,
  ];

  let nombre = "";
  let apellido = "";

  for (const line of lines) {
    const apellidoMatch = line.match(
      /(?:APELLIDO|SURNAME|LAST\s*NAME)[:\s]*(.+)/i
    );
    if (apellidoMatch) {
      apellido = apellidoMatch[1].trim();
    }
    const nombreMatch = line.match(
      /(?:NOMBRE|GIVEN\s*NAME|FIRST\s*NAME)[:\s]*(.+)/i
    );
    if (nombreMatch) {
      nombre = nombreMatch[1].trim();
    }
  }

  if (apellido && nombre) {
    result.nombre = `${nombre} ${apellido}`;
  } else if (nombre) {
    result.nombre = nombre;
  } else if (apellido) {
    result.nombre = apellido;
  } else {
    // Try to find consecutive capitalized words that look like a name
    const nameCandidate = lines.find(
      (l) =>
        /^[A-ZÁÉÍÓÚÑ]{2,}\s+[A-ZÁÉÍÓÚÑ]{2,}/.test(l) &&
        !/REPUBLICA|PANAMA|CEDULA|TRIBUNAL|ELECTORAL/i.test(l)
    );
    if (nameCandidate) {
      result.nombre = nameCandidate
        .split(/\s+/)
        .map(
          (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        )
        .join(" ");
    }
  }

  // --- Fecha de nacimiento ---
  const fechaMatch = fullText.match(
    /(?:NACIMIENTO|BIRTH|F\.?\s*NAC|FECHA\s*NAC)[:\s.]*(\d{1,2}[\s/.-]\d{1,2}[\s/.-]\d{2,4})/i
  );

  // --- Sexo ---
  const sexoMatch = fullText.match(/\b(MASCULINO|FEMENINO|MALE|FEMALE|[MF])\b/i);

  // --- Nacionalidad ---
  if (/PANAM[AÁ]/i.test(fullText)) {
    result.nacionalidad = "Panameña";
  } else {
    const nacMatch = fullText.match(
      /(?:NACIONALIDAD|NATIONALITY)[:\s]*([A-ZÁÉÍÓÚÑa-záéíóúñ]+)/i
    );
    if (nacMatch) {
      result.nacionalidad = nacMatch[1];
    }
  }

  // --- Lugar / Dirección ---
  const lugarMatch = fullText.match(
    /(?:LUGAR|DIRECCI[OÓ]N|ADDRESS|RESIDENCIA|PROVINCIA)[:\s]*(.+)/i
  );
  if (lugarMatch) {
    result.direccion = lugarMatch[1].trim();
  }

  // --- Passport patterns ---
  // MRZ line detection (bottom of passport)
  const mrzLine = lines.find((l) => /^P</.test(l) || /^[A-Z]{2}[A-Z<]/.test(l));
  if (mrzLine) {
    // Parse MRZ
    const mrzParts = mrzLine.replace(/</g, " ").trim().split(/\s+/);
    if (mrzParts.length >= 3) {
      if (!result.nacionalidad && mrzParts[0]?.length >= 2) {
        const countryCode = mrzParts[0].substring(1, 4).trim();
        if (countryCode === "PAN") result.nacionalidad = "Panameña";
      }
    }
  }

  // Passport number
  const passportMatch = fullText.match(
    /(?:PASAPORTE|PASSPORT|No\.?\s*PASAPORTE)[:\s]*([A-Z0-9]{6,12})/i
  );
  if (passportMatch && !result.cedula) {
    result.cedula = passportMatch[1];
  }

  return result;
}

export default function NuevaDebidaDiligenciaPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMessage, setScanMessage] = useState("");
  const [cedulaFrontal, setCedulaFrontal] = useState<File | null>(null);
  const [cedulaReverso, setCedulaReverso] = useState<File | null>(null);
  const [cedulaFrontalPreview, setCedulaFrontalPreview] = useState("");
  const [cedulaReversoPreview, setCedulaReversoPreview] = useState("");
  const [formData, setFormData] = useState<FormData>({
    nombre: "",
    cedula: "",
    nacionalidad: "",
    direccion: "",
    telefono: "",
    email: "",
    ocupacion: "",
    pep: "false",
    origenFondos: "",
    observaciones: "",
  });
  const [extractedFields, setExtractedFields] = useState<Set<string>>(
    new Set()
  );

  const formRef = useRef<HTMLFormElement>(null);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const runOCR = async (imageDataUrl: string) => {
    setScanning(true);
    setScanProgress(0);
    setScanMessage("Iniciando escaneo del documento...");

    try {
      const result = await Tesseract.recognize(imageDataUrl, "spa+eng", {
        logger: (info) => {
          if (info.status === "recognizing text") {
            setScanProgress(Math.round((info.progress || 0) * 100));
            setScanMessage("Extrayendo texto del documento...");
          }
        },
      });

      const text = result.data.text;
      setScanMessage("Analizando datos extraídos...");

      const parsed = parseCedulaText(text);
      const newExtracted = new Set(extractedFields);

      setFormData((prev) => {
        const updated = { ...prev };
        if (parsed.nombre && !prev.nombre) {
          updated.nombre = parsed.nombre;
          newExtracted.add("nombre");
        }
        if (parsed.cedula && !prev.cedula) {
          updated.cedula = parsed.cedula;
          newExtracted.add("cedula");
        }
        if (parsed.nacionalidad && !prev.nacionalidad) {
          updated.nacionalidad = parsed.nacionalidad;
          newExtracted.add("nacionalidad");
        }
        if (parsed.direccion && !prev.direccion) {
          updated.direccion = parsed.direccion;
          newExtracted.add("direccion");
        }
        return updated;
      });

      setExtractedFields(newExtracted);

      const fieldsFound = Object.keys(parsed).length;
      setScanMessage(
        fieldsFound > 0
          ? `Se extrajeron ${fieldsFound} campo(s) del documento.`
          : "No se pudieron extraer datos. Verifique la calidad de la imagen."
      );
    } catch (error) {
      console.error("OCR Error:", error);
      setScanMessage("Error al escanear el documento. Intente con otra imagen.");
    } finally {
      setScanning(false);
      setTimeout(() => setScanMessage(""), 5000);
    }
  };

  const handleFileChange = (
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (s: string) => void,
    autoScan: boolean
  ) => {
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setPreview(dataUrl);
        if (autoScan) {
          runOCR(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadFile = async (file: File, tipo: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("tipo", tipo);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const body: Record<string, unknown> = {
      ...formData,
      pep: formData.pep === "true",
    };

    try {
      if (cedulaFrontal) {
        body.cedulaFrontalUrl = await uploadFile(cedulaFrontal, "cedula");
      }
      if (cedulaReverso) {
        body.cedulaReversoUrl = await uploadFile(cedulaReverso, "cedula");
      }

      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        router.push("/dashboard/debida-diligencia");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900 transition ${
      extractedFields.has(field)
        ? "border-green-400 bg-green-50"
        : "border-gray-300"
    }`;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Nueva Debida Diligencia - Persona Natural
        </h1>
        <p className="text-gray-500 mt-1">
          Suba la foto de la cédula o pasaporte para extraer los datos
          automáticamente, o llene el formulario manualmente
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        {/* Escaneo de Documento - PRIMERO */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 shadow-sm border border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Escaneo Inteligente de Documento
              </h2>
              <p className="text-sm text-gray-600">
                Suba la cédula o pasaporte y los datos se llenarán
                automáticamente
              </p>
            </div>
          </div>

          {/* Progress bar */}
          {scanning && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-blue-700 font-medium">
                  {scanMessage}
                </span>
                <span className="text-sm text-blue-600">{scanProgress}%</span>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Success/Error message */}
          {!scanning && scanMessage && (
            <div
              className={`mb-4 p-3 rounded-lg text-sm font-medium ${
                scanMessage.includes("error") || scanMessage.includes("No se")
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {scanMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cédula / Pasaporte - Frente
              </label>
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 text-center hover:border-blue-500 transition bg-white">
                {cedulaFrontalPreview ? (
                  <div className="relative">
                    <img
                      src={cedulaFrontalPreview}
                      alt="Documento Frente"
                      className="max-h-48 mx-auto rounded"
                    />
                    <div className="absolute top-1 right-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => runOCR(cedulaFrontalPreview)}
                        disabled={scanning}
                        className="bg-gold-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-gold-600 disabled:opacity-50"
                        title="Re-escanear"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCedulaFrontal(null);
                          setCedulaFrontalPreview("");
                        }}
                        className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <svg className="w-12 h-12 mx-auto text-blue-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm font-medium text-blue-600">
                      Subir foto frontal del documento
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Se extraerán los datos automáticamente
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0] || null,
                          setCedulaFrontal,
                          setCedulaFrontalPreview,
                          true
                        )
                      }
                    />
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cédula / Pasaporte - Reverso
              </label>
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-4 text-center hover:border-blue-500 transition bg-white">
                {cedulaReversoPreview ? (
                  <div className="relative">
                    <img
                      src={cedulaReversoPreview}
                      alt="Documento Reverso"
                      className="max-h-48 mx-auto rounded"
                    />
                    <div className="absolute top-1 right-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => runOCR(cedulaReversoPreview)}
                        disabled={scanning}
                        className="bg-gold-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-gold-600 disabled:opacity-50"
                        title="Re-escanear"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCedulaReverso(null);
                          setCedulaReversoPreview("");
                        }}
                        className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <svg className="w-12 h-12 mx-auto text-blue-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm font-medium text-blue-600">
                      Subir foto del reverso
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Se extraerán datos adicionales si los hay
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0] || null,
                          setCedulaReverso,
                          setCedulaReversoPreview,
                          true
                        )
                      }
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          {extractedFields.size > 0 && (
            <div className="mt-4 flex items-center gap-2 text-sm text-green-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Campos auto-completados (resaltados en verde): {Array.from(extractedFields).join(", ")}.
                Verifique y corrija si es necesario.
              </span>
            </div>
          )}
        </div>

        {/* Datos Personales */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Datos Personales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre Completo *
              </label>
              <input
                name="nombre"
                value={formData.nombre}
                onChange={(e) => updateField("nombre", e.target.value)}
                required
                className={inputClass("nombre")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cédula / Pasaporte *
              </label>
              <input
                name="cedula"
                value={formData.cedula}
                onChange={(e) => updateField("cedula", e.target.value)}
                required
                className={inputClass("cedula")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nacionalidad *
              </label>
              <input
                name="nacionalidad"
                value={formData.nacionalidad}
                onChange={(e) => updateField("nacionalidad", e.target.value)}
                required
                className={inputClass("nacionalidad")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ocupación
              </label>
              <input
                name="ocupacion"
                value={formData.ocupacion}
                onChange={(e) => updateField("ocupacion", e.target.value)}
                className={inputClass("ocupacion")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono *
              </label>
              <input
                name="telefono"
                value={formData.telefono}
                onChange={(e) => updateField("telefono", e.target.value)}
                required
                className={inputClass("telefono")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Correo Electrónico
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={inputClass("email")}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dirección *
              </label>
              <input
                name="direccion"
                value={formData.direccion}
                onChange={(e) => updateField("direccion", e.target.value)}
                required
                className={inputClass("direccion")}
              />
            </div>
          </div>
        </div>

        {/* PEP y Origen de Fondos */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Información de Compliance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Persona Expuesta Políticamente (PEP) *
              </label>
              <select
                name="pep"
                value={formData.pep}
                onChange={(e) => updateField("pep", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900"
              >
                <option value="false">No</option>
                <option value="true">Sí</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Origen de Fondos
              </label>
              <select
                name="origenFondos"
                value={formData.origenFondos}
                onChange={(e) => updateField("origenFondos", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900"
              >
                <option value="">Seleccionar</option>
                <option value="salario">Salario</option>
                <option value="negocio_propio">Negocio Propio</option>
                <option value="herencia">Herencia</option>
                <option value="inversiones">Inversiones</option>
                <option value="venta_inmueble">Venta de Inmueble</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observaciones
              </label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={(e) => updateField("observaciones", e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold-400 focus:border-transparent outline-none text-gray-900"
              />
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || scanning}
            className="px-6 py-2 bg-gold-500 text-white rounded-lg font-medium hover:bg-gold-600 transition disabled:opacity-50"
          >
            {loading ? "Guardando..." : "Guardar Debida Diligencia"}
          </button>
        </div>
      </form>
    </div>
  );
}
