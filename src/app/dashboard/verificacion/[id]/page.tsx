"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils";

interface Verification {
  id: string;
  identityId: string | null;
  verificationId: string | null;
  status: string;
  documentType: string | null;
  extractedData: string | null;
  dashboardUrl: string | null;
  createdAt: string;
}

function getStatusBadge(status: string) {
  const styles: Record<string, { bg: string; label: string }> = {
    pending: { bg: "bg-yellow-100 text-yellow-800 border-yellow-300", label: "Pendiente" },
    verified: { bg: "bg-green-100 text-green-800 border-green-300", label: "Verificado" },
    reviewNeeded: { bg: "bg-orange-100 text-orange-800 border-orange-300", label: "Requiere Revisión" },
    rejected: { bg: "bg-red-100 text-red-800 border-red-300", label: "Rechazado" },
  };
  const s = styles[status] || styles.pending;
  return <span className={`px-3 py-1 rounded-full text-sm font-bold border ${s.bg}`}>{s.label}</span>;
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex justify-between text-sm py-2 border-b border-gray-50">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-900 font-medium text-right max-w-[60%]">{String(value)}</span>
    </div>
  );
}

export default function VerificacionDetallePage() {
  const { id } = useParams();
  const router = useRouter();
  const [verification, setVerification] = useState<Verification | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/metamap/status?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data && !data.error) setVerification(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  if (!verification) return <div className="text-center py-12 text-gray-500">Verificación no encontrada</div>;

  const data = verification.extractedData ? JSON.parse(verification.extractedData) : null;

  if (!data) {
    return (
      <div className="max-w-4xl mx-auto">
        <button onClick={() => router.back()} className="mb-4 text-gold-600 hover:text-gold-800 text-sm font-medium flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Volver
        </button>
        <div className="text-center py-12 bg-white rounded-xl border">
          <p className="text-gray-500">Esta verificación aún no tiene datos. Puede estar pendiente de procesamiento.</p>
        </div>
      </div>
    );
  }

  // Parse all data
  const facematch = data.facematch as { status?: string; score?: number; ageFromSelfie?: string } | undefined;
  const ageCheck = data.ageCheck as { age?: number; underage?: boolean; ageThreshold?: number } | undefined;
  const computed = data.computed as { age?: { data: number } } | undefined;
  const selfieUrl = data.selfiePhotoUrl as string | undefined;
  const photos = data.photos as string[] | undefined;
  const watchlists = data.watchlists as Array<{
    watchlist: { id: number; name: string; watchlistType: string };
    searchResult: unknown;
    searchParams: { fullName?: string; documentNumber?: string; dateOfBirth?: string };
    searchedAt: string;
  }> | undefined;
  const watchlistHits = (data.watchlistHits as number) || 0;
  const watchlistsChecked = (data.watchlistsChecked as number) || 0;
  const device = data.deviceFingerprint as {
    ua?: string;
    browser?: { name?: string; version?: string };
    os?: { name?: string; version?: string };
    device?: { vendor?: string; model?: string };
    ip?: string;
    origin?: string;
    app?: { platform?: string; version?: string };
  } | undefined;

  const sexMap: Record<string, string> = { M: "Masculino", F: "Femenino" };
  const nationalityMap: Record<string, string> = { PAN: "Panameña", USA: "Estadounidense", COL: "Colombiana" };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back button */}
      <button onClick={() => router.back()} className="mb-4 text-gold-600 hover:text-gold-800 text-sm font-medium flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Volver al historial
      </button>

      {/* Header */}
      <div className={`rounded-xl p-6 border-2 mb-6 ${
        verification.status === "verified" ? "bg-green-50 border-green-300" :
        verification.status === "rejected" ? "bg-red-50 border-red-300" :
        verification.status === "reviewNeeded" ? "bg-orange-50 border-orange-300" :
        "bg-gray-50 border-gray-300"
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{data.fullName || "Sin nombre"}</h1>
            <p className="text-gray-600 mt-1">
              {data.documentNumber || ""} | {verification.documentType || "Documento"} | {formatDate(verification.createdAt)}
            </p>
          </div>
          {getStatusBadge(verification.status)}
        </div>
      </div>

      <div className="space-y-6">
        {/* Datos Personales */}
        <Section title="Datos Personales" icon={<svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <div>
              <InfoRow label="Nombre Completo" value={data.fullName} />
              <InfoRow label="Nombres" value={data.firstName} />
              <InfoRow label="Apellido" value={data.surname} />
              <InfoRow label="Cédula / Documento" value={data.documentNumber} />
              <InfoRow label="Tipo de Documento" value={data.documentType} />
              <InfoRow label="Subtipo" value={data.documentSubtype} />
            </div>
            <div>
              <InfoRow label="Fecha de Nacimiento" value={data.dateOfBirth} />
              <InfoRow label="Edad" value={computed?.age?.data || ageCheck?.age} />
              <InfoRow label="Sexo" value={sexMap[data.sex] || data.sex} />
              <InfoRow label="Nacionalidad" value={nationalityMap[data.nationality] || data.nationality} />
              <InfoRow label="Lugar de Nacimiento" value={data.placeOfBirth} />
              <InfoRow label="País de Emisión" value={nationalityMap[data.issueCountry] || data.issueCountry} />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <InfoRow label="Fecha de Emisión" value={data.emissionDate} />
            <InfoRow label="Fecha de Expiración" value={data.expirationDate} />
          </div>
          {ageCheck && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <InfoRow label="Mayor de Edad" value={ageCheck.underage ? `No (menor de ${ageCheck.ageThreshold || 18})` : `Sí (mayor de ${ageCheck.ageThreshold || 18})`} />
            </div>
          )}
        </Section>

        {/* Reconocimiento Facial */}
        <Section title="Reconocimiento Facial" icon={<svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}>
          {facematch ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Resultado</span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${facematch.status === "OK" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {facematch.status === "OK" ? "Documento y selfie coinciden" : `No coincide: ${facematch.status}`}
                </span>
              </div>
              {facematch.score !== undefined && (
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Porcentaje de similitud</span>
                    <span className="font-bold text-gray-900 text-lg">{facematch.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className={`h-3 rounded-full transition-all ${facematch.score >= 80 ? "bg-green-500" : facematch.score >= 60 ? "bg-yellow-500" : "bg-red-500"}`} style={{ width: `${facematch.score}%` }} />
                  </div>
                </div>
              )}
              <InfoRow label="Edad estimada por selfie" value={facematch.ageFromSelfie ? `${facematch.ageFromSelfie} años` : undefined} />
            </div>
          ) : (
            <p className="text-sm text-gray-400">Sin datos de reconocimiento facial</p>
          )}
        </Section>

        {/* Watchlists - TODAS */}
        <Section title={`Screening de Listas (${watchlistsChecked} verificadas)`} icon={<svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}>
          {/* Summary */}
          <div className={`p-4 rounded-lg mb-4 text-center ${watchlistHits > 0 ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
            {watchlistHits > 0 ? (
              <p className="text-sm font-bold text-red-800">ALERTA: {watchlistHits} coincidencia(s) encontrada(s) en listas de control</p>
            ) : (
              <p className="text-sm font-bold text-green-800">Sin coincidencias en ninguna lista de control</p>
            )}
          </div>

          {/* All watchlists table */}
          {watchlists && watchlists.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-gray-600">Lista</th>
                    <th className="text-center px-3 py-2 font-semibold text-gray-600">Resultado</th>
                    <th className="text-left px-3 py-2 font-semibold text-gray-600">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {watchlists.map((wl, i) => (
                    <tr key={i} className={`border-b border-gray-50 ${wl.searchResult ? "bg-red-50" : ""}`}>
                      <td className="px-3 py-2 text-gray-900">{wl.watchlist?.name}</td>
                      <td className="px-3 py-2 text-center">
                        {wl.searchResult ? (
                          <span className="bg-red-100 text-red-800 px-2 py-0.5 rounded-full text-xs font-bold">COINCIDENCIA</span>
                        ) : (
                          <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-xs font-bold">LIMPIO</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-gray-500">{wl.searchedAt ? new Date(wl.searchedAt).toLocaleString("es-PA") : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        {/* Fotos del documento y selfie */}
        <Section title="Documentos y Selfie Capturados" icon={<svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {selfieUrl && (
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Selfie</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  <img src={selfieUrl} alt="Selfie" className="w-full h-auto object-contain max-h-72" />
                </div>
                <a href={selfieUrl} download="selfie.jpeg" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-gold-600 hover:text-gold-800 font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Descargar
                </a>
              </div>
            )}
            {photos?.map((photoUrl, i) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Cédula - {i === 0 ? "Frente" : "Reverso"}
                </p>
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  <img src={photoUrl} alt={`Documento ${i + 1}`} className="w-full h-auto object-contain max-h-72" />
                </div>
                <a href={photoUrl} download={`cedula-${i === 0 ? "frente" : "reverso"}.jpeg`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-gold-600 hover:text-gold-800 font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Descargar
                </a>
              </div>
            ))}
          </div>
        </Section>

        {/* Dispositivo y Origen */}
        {device && (
          <Section title="Dispositivo y Origen de la Verificación" icon={<svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <div>
                <InfoRow label="Navegador" value={device.browser ? `${device.browser.name} ${device.browser.version}` : undefined} />
                <InfoRow label="Sistema Operativo" value={device.os ? `${device.os.name} ${device.os.version}` : undefined} />
                <InfoRow label="Dispositivo" value={device.device ? `${device.device.vendor} ${device.device.model}` : undefined} />
              </div>
              <div>
                <InfoRow label="Dirección IP" value={device.ip} />
                <InfoRow label="Plataforma" value={device.app?.platform} />
                <InfoRow label="Versión SDK" value={device.app?.version} />
                <InfoRow label="Origen" value={device.origin} />
              </div>
            </div>
          </Section>
        )}

        {/* Verificación técnica */}
        <Section title="Información de la Verificación" icon={<svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <div>
              <InfoRow label="ID Verificación (ZD)" value={verification.id} />
              <InfoRow label="ID Verificación (MetaMap)" value={verification.verificationId} />
              <InfoRow label="ID Identidad (MetaMap)" value={verification.identityId} />
            </div>
            <div>
              <InfoRow label="Fecha de Verificación" value={data.verificationDate ? formatDate(data.verificationDate) : formatDate(verification.createdAt)} />
              <InfoRow label="Tipo de Documento" value={verification.documentType} />
              <InfoRow label="Estado" value={verification.status} />
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
