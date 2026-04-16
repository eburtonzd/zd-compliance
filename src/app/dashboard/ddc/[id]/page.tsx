"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { formatDate, getDDCTipoColor, getDDCEstadoColor, getRiskColor } from "@/lib/utils";
import { jsPDF } from "jspdf";

interface DDCRecord {
  id: string;
  tipo: string;
  estado: string;
  nombre: string | null;
  cedula: string | null;
  nacionalidad: string | null;
  fechaNacimiento: string | null;
  sexo: string | null;
  lugarNacimiento: string | null;
  documentType: string | null;
  telefono: string | null;
  email: string | null;
  direccion: string | null;
  ocupacion: string | null;
  pep: boolean;
  origenFondos: string | null;
  origenFondosDetalle: string | null;
  propositoRelacion: string | null;
  actividadEconomica: string | null;
  ingresosMensuales: string | null;
  referenciasBancarias: string | null;
  fuenteRiqueza: string | null;
  estructuraPropiedad: string | null;
  aprobadoPor: string | null;
  frecuenciaMonitoreo: string | null;
  justificacionRelacion: string | null;
  nivelRiesgo: string;
  metamapVerificationId: string | null;
  metamapIdentityId: string | null;
  metamapStatus: string | null;
  metamapExtractedData: string | null;
  selfieUrl: string | null;
  documentoFrenteUrl: string | null;
  documentoReversoUrl: string | null;
  watchlistData: string | null;
  watchlistHits: number;
  watchlistsChecked: number;
  facematchScore: number | null;
  facematchStatus: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  user?: { name: string | null; email: string };
}

function Section({ title, icon, children, badge }: { title: string; icon: React.ReactNode; children: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">{icon}{title}</h2>
        {badge}
      </div>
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

export default function DDCDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [record, setRecord] = useState<DDCRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);
  const [changeLog, setChangeLog] = useState<{ id: string; campo: string; valorAnterior: string | null; valorNuevo: string | null; createdAt: string; user: { name: string | null; email: string } | null }[]>([]);

  useEffect(() => {
    fetch(`/api/ddc/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) setRecord(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    fetch(`/api/ddc/${id}/history`)
      .then((res) => res.json())
      .then((data) => { if (Array.isArray(data)) setChangeLog(data); })
      .catch(() => {});
  }, [id]);

  const handleApproval = async (aprobado: boolean) => {
    setApproving(true);
    try {
      const res = await fetch(`/api/ddc/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aprobado }),
      });
      if (res.ok) {
        const data = await res.json();
        setRecord((prev) => prev ? { ...prev, estado: data.estado, aprobadoPor: data.aprobadoPor } : null);
      } else {
        const err = await res.json();
        alert(err.error || "Error");
      }
    } finally { setApproving(false); }
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  if (!record) return <div className="text-center py-12 text-gray-500">Registro no encontrado</div>;

  // Parse MetaMap extracted data
  const mm = record.metamapExtractedData ? (() => { try { return JSON.parse(record.metamapExtractedData); } catch { return null; } })() : null;

  // Parse watchlist data (from MetaMap or from KYC engine)
  const watchlists = (() => {
    // First try from metamapExtractedData (MetaMap watchlists)
    if (mm?.watchlists && Array.isArray(mm.watchlists)) return mm.watchlists;
    // Then try from watchlistData field
    if (record.watchlistData) { try { return JSON.parse(record.watchlistData); } catch { return []; } }
    return [];
  })();

  // Facematch data — from DDCRecord fields or from metamapExtractedData
  const facematch = mm?.facematch || (record.facematchScore != null ? { score: record.facematchScore, status: record.facematchStatus } : null);
  const ageCheck = mm?.ageCheck;
  const computed = mm?.computed;

  // Photos — from DDCRecord fields or from metamapExtractedData
  const selfieUrl = record.selfieUrl || mm?.selfiePhotoUrl;
  const photos: string[] = mm?.photos || [record.documentoFrenteUrl, record.documentoReversoUrl].filter(Boolean) as string[];

  // Device fingerprint from MetaMap
  const device = mm?.deviceFingerprint;

  // KYC investigation (from manual screening)
  const kycInvestigation = mm?.kycInvestigation;

  const sexMap: Record<string, string> = { M: "Masculino", F: "Femenino" };
  const nationalityMap: Record<string, string> = { PAN: "Panameña", USA: "Estadounidense", COL: "Colombiana" };

  // Build download content
  const downloadExpediente = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const contentWidth = pageWidth - margin * 2;
    let y = 15;

    const gold = [197, 160, 40] as const;
    const darkBg = [26, 26, 46] as const;
    const gray = [100, 100, 100] as const;
    const black = [30, 30, 30] as const;

    const checkPage = (needed: number) => {
      if (y + needed > 275) { doc.addPage(); y = 15; }
    };

    const addTitle = (text: string) => {
      checkPage(18);
      doc.setFillColor(...darkBg);
      doc.rect(margin, y, contentWidth, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text(text, margin + 3, y + 7);
      y += 14;
      doc.setTextColor(...black);
    };

    const addRow = (label: string, value: string | null | undefined) => {
      if (!value && value !== "") return;
      checkPage(8);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...gray);
      doc.text(label + ":", margin, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...black);
      const lines = doc.splitTextToSize(String(value || "N/A"), contentWidth - 55);
      doc.text(lines, margin + 55, y);
      y += Math.max(lines.length * 5, 6);
    };

    const addLine = () => {
      checkPage(5);
      doc.setDrawColor(220, 220, 220);
      doc.line(margin, y, pageWidth - margin, y);
      y += 3;
    };

    // === HEADER ===
    doc.setFillColor(...darkBg);
    doc.rect(0, 0, pageWidth, 40, "F");
    doc.setTextColor(...gold);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("EXPEDIENTE DDC", margin, 18);
    doc.setFontSize(10);
    doc.setTextColor(200, 200, 200);
    doc.text("ZD Legal Services - Panama", margin, 26);
    doc.setFontSize(8);
    doc.text("Ley 23/2015 - Prevencion de Blanqueo de Capitales", margin, 32);

    // Badges on right
    doc.setFillColor(...gold);
    doc.roundedRect(pageWidth - 65, 10, 50, 8, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(record.tipo.toUpperCase(), pageWidth - 40, 15.5, { align: "center" });

    const riskColors: Record<string, [number, number, number]> = { bajo: [34, 197, 94], medio: [234, 179, 8], alto: [239, 68, 68] };
    const rc = riskColors[record.nivelRiesgo] || [100, 100, 100];
    doc.setFillColor(...rc);
    doc.roundedRect(pageWidth - 65, 22, 50, 8, 2, 2, "F");
    doc.text(`RIESGO: ${record.nivelRiesgo.toUpperCase()}`, pageWidth - 40, 27.5, { align: "center" });

    y = 48;

    // === INFO GENERAL ===
    addTitle("INFORMACION GENERAL");
    addRow("Tipo de DDC", record.tipo.toUpperCase());
    addRow("Estado", record.estado.replace(/_/g, " ").toUpperCase());
    addRow("Nivel de Riesgo", record.nivelRiesgo.toUpperCase());
    addRow("Fecha de Creacion", formatDate(record.createdAt));
    if (record.completedAt) addRow("Fecha Completado", formatDate(record.completedAt));
    if (record.user?.name) addRow("Creado por", `${record.user.name} (${record.user.email})`);
    addLine();

    // === IDENTIFICACION ===
    addTitle("DATOS DE IDENTIFICACION");
    addRow("Nombre Completo", record.nombre || mm?.fullName);
    addRow("Nombres", mm?.firstName);
    addRow("Apellido", mm?.surname);
    addRow("Cedula/Pasaporte", record.cedula || mm?.documentNumber);
    addRow("Nacionalidad", nationalityMap[record.nacionalidad || mm?.nationality || ""] || record.nacionalidad || mm?.nationality);
    addRow("Fecha de Nacimiento", record.fechaNacimiento || mm?.dateOfBirth);
    addRow("Edad", String(computed?.age?.data || ageCheck?.age || "N/A"));
    addRow("Sexo", sexMap[record.sexo || mm?.sex || ""] || record.sexo || mm?.sex);
    addRow("Lugar de Nacimiento", record.lugarNacimiento || mm?.placeOfBirth);
    addRow("Tipo de Documento", record.documentType || mm?.documentType);
    if (mm?.emissionDate) addRow("Fecha de Emision", mm.emissionDate);
    if (mm?.expirationDate) addRow("Fecha de Expiracion", mm.expirationDate);
    addLine();

    // === CONTACTO ===
    addTitle("DATOS DE CONTACTO");
    addRow("Telefono", record.telefono);
    addRow("Email", record.email);
    addRow("Direccion", record.direccion);
    addRow("Ocupacion", record.ocupacion);
    addLine();

    // === COMPLIANCE ===
    addTitle("INFORMACION DE COMPLIANCE");
    addRow("PEP", record.pep ? "SI" : "NO");
    addRow("Origen de Fondos", record.origenFondos);
    if (record.origenFondosDetalle) addRow("Detalle Origen", record.origenFondosDetalle);
    if (record.propositoRelacion) addRow("Proposito Relacion", record.propositoRelacion);
    if (record.actividadEconomica) addRow("Actividad Economica", record.actividadEconomica);
    if (record.ingresosMensuales) addRow("Ingresos Mensuales", record.ingresosMensuales);
    if (record.referenciasBancarias) addRow("Ref. Bancarias", record.referenciasBancarias);
    addLine();

    // === REFORZADA ===
    if (record.tipo === "reforzada") {
      addTitle("DEBIDA DILIGENCIA REFORZADA (EDD)");
      addRow("Fuente de Riqueza", record.fuenteRiqueza);
      addRow("Estructura Propiedad", record.estructuraPropiedad);
      addRow("Frecuencia Monitoreo", record.frecuenciaMonitoreo);
      addRow("Justificacion", record.justificacionRelacion);
      addRow("Aprobado Por", record.aprobadoPor || "Pendiente");
      addLine();
    }

    // === FACEMATCH ===
    if (facematch) {
      addTitle("RECONOCIMIENTO FACIAL");
      addRow("Resultado", facematch.status === "OK" ? "COINCIDE" : facematch.status);
      addRow("Score Similitud", `${facematch.score}%`);
      if (facematch.ageFromSelfie) addRow("Edad Estimada", `${facematch.ageFromSelfie} anos`);
      if (ageCheck) {
        addRow("Edad Verificada", `${ageCheck.age} anos`);
        addRow("Mayor de Edad", ageCheck.underage ? "NO" : "SI");
      }
      addLine();
    }

    // === WATCHLISTS ===
    if (watchlists.length > 0) {
      addTitle(`SCREENING DE LISTAS (${watchlists.length} verificadas)`);
      checkPage(12);
      doc.setFillColor(record.watchlistHits > 0 ? 254 : 240, record.watchlistHits > 0 ? 226 : 253, record.watchlistHits > 0 ? 226 : 244);
      doc.rect(margin, y, contentWidth, 8, "F");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(record.watchlistHits > 0 ? 153 : 22, record.watchlistHits > 0 ? 27 : 163, record.watchlistHits > 0 ? 27 : 74);
      doc.text(record.watchlistHits > 0 ? `ALERTA: ${record.watchlistHits} COINCIDENCIA(S)` : "SIN COINCIDENCIAS", margin + 3, y + 5.5);
      y += 12;

      // Table header
      checkPage(8);
      doc.setFillColor(245, 245, 245);
      doc.rect(margin, y, contentWidth, 7, "F");
      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...gray);
      doc.text("LISTA", margin + 2, y + 5);
      doc.text("RESULTADO", pageWidth - margin - 30, y + 5);
      y += 9;

      watchlists.forEach((wl: Record<string, unknown>) => {
        checkPage(7);
        const name = (wl.watchlist as Record<string, string>)?.name || (wl as Record<string, string>).source || "Lista";
        const hasHit = wl.searchResult !== null && wl.searchResult !== undefined;
        const found = (wl as Record<string, boolean>).found;
        const isHit = hasHit || found === true;

        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...black);
        doc.text(name.substring(0, 60), margin + 2, y + 4);

        if (isHit) {
          doc.setFillColor(254, 226, 226);
          doc.roundedRect(pageWidth - margin - 32, y + 0.5, 30, 5, 1, 1, "F");
          doc.setTextColor(153, 27, 27);
        } else {
          doc.setFillColor(220, 252, 231);
          doc.roundedRect(pageWidth - margin - 32, y + 0.5, 30, 5, 1, 1, "F");
          doc.setTextColor(22, 101, 52);
        }
        doc.setFont("helvetica", "bold");
        doc.text(isHit ? "COINCIDENCIA" : "LIMPIO", pageWidth - margin - 17, y + 4, { align: "center" });
        y += 7;
      });
      addLine();
    }

    // === KYC INVESTIGATION ===
    if (kycInvestigation) {
      addTitle("INVESTIGACION KYC AUTOMATICA");
      addRow("Score de Riesgo", `${kycInvestigation.riskScore}/100`);
      addRow("Nivel de Riesgo", kycInvestigation.riskLevel?.toUpperCase());
      addRow("OFAC", kycInvestigation.ofac?.found ? "COINCIDENCIA" : "LIMPIO");
      addRow("PEP", kycInvestigation.pep?.isPep ? "SI" : "NO");
      if (kycInvestigation.recomendacion) addRow("Recomendacion", kycInvestigation.recomendacion);
      addLine();
    }

    // === METAMAP ===
    if (record.metamapVerificationId) {
      addTitle("VERIFICACION METAMAP");
      addRow("Verification ID", record.metamapVerificationId);
      addRow("Identity ID", record.metamapIdentityId);
      addRow("Estado MetaMap", record.metamapStatus);
      addLine();
    }

    // === FOOTER ===
    checkPage(20);
    y += 5;
    doc.setFillColor(...darkBg);
    doc.rect(margin, y, contentWidth, 15, "F");
    doc.setTextColor(200, 200, 200);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(`Documento generado: ${new Date().toLocaleString("es-PA")}`, margin + 3, y + 5);
    doc.text("ZD Legal Services - Sistema de Cumplimiento", margin + 3, y + 10);
    doc.setTextColor(...gold);
    doc.text("CONFIDENCIAL", pageWidth - margin - 3, y + 7.5, { align: "right" });

    // Page numbers
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(180, 180, 180);
      doc.text(`Pagina ${i} de ${totalPages}`, pageWidth - margin, 290, { align: "right" });
    }

    doc.save(`DDC_${record.cedula || record.id}_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <Link href="/dashboard/ddc" className="text-gold-600 hover:text-gold-800 text-sm font-medium mb-4 inline-flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Volver a DDC
      </Link>

      {/* Header */}
      <div className={`rounded-xl p-6 border-2 mb-6 ${
        record.estado === "aprobada" || record.estado === "completada" ? "bg-green-50 border-green-300" :
        record.estado === "rechazada" ? "bg-red-50 border-red-300" :
        record.estado === "pendiente_aprobacion" ? "bg-amber-50 border-amber-300" :
        "bg-white border-gray-200"
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{record.nombre || mm?.fullName || "Sin nombre"}</h1>
            <p className="text-gray-600 mt-1">Cédula: {record.cedula || mm?.documentNumber || "N/A"}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${getDDCTipoColor(record.tipo)}`}>{record.tipo.toUpperCase()}</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDDCEstadoColor(record.estado)}`}>{record.estado.replace(/_/g, " ")}</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(record.nivelRiesgo)}`}>Riesgo: {record.nivelRiesgo}</span>
            </div>
            <p className="text-sm text-gray-500 mt-2">{formatDate(record.createdAt)}</p>
            {record.user?.name && <p className="text-sm text-gold-600 mt-1">Creado por: {record.user.name}</p>}
          </div>
          <button onClick={downloadExpediente} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition flex items-center gap-2 flex-shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Descargar Expediente
          </button>
        </div>
      </div>

      {/* Approval */}
      {record.estado === "pendiente_aprobacion" && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-amber-900 mb-2">Aprobación Requerida</h2>
          <p className="text-sm text-amber-700 mb-4">Esta DDC reforzada requiere aprobación del Oficial de Cumplimiento.</p>
          <div className="flex gap-3">
            <button onClick={() => handleApproval(true)} disabled={approving} className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50">Aprobar</button>
            <button onClick={() => handleApproval(false)} disabled={approving} className="bg-red-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-red-700 disabled:opacity-50">Rechazar</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Datos de Identificación */}
        <Section title="Datos de Identificación" icon={<svg className="w-5 h-5 text-gold-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}>
          <InfoRow label="Nombre Completo" value={record.nombre || mm?.fullName} />
          <InfoRow label="Nombres" value={mm?.firstName} />
          <InfoRow label="Apellido" value={mm?.surname} />
          <InfoRow label="Cédula / Documento" value={record.cedula || mm?.documentNumber} />
          <InfoRow label="Tipo de Documento" value={record.documentType || mm?.documentType} />
          <InfoRow label="Fecha de Nacimiento" value={record.fechaNacimiento || mm?.dateOfBirth} />
          <InfoRow label="Edad" value={computed?.age?.data || ageCheck?.age} />
          <InfoRow label="Sexo" value={sexMap[record.sexo || mm?.sex || ""] || record.sexo || mm?.sex} />
          <InfoRow label="Nacionalidad" value={nationalityMap[record.nacionalidad || mm?.nationality || ""] || record.nacionalidad || mm?.nationality} />
          <InfoRow label="Lugar de Nacimiento" value={record.lugarNacimiento || mm?.placeOfBirth} />
          <InfoRow label="País de Emisión" value={nationalityMap[mm?.issueCountry || ""] || mm?.issueCountry} />
          <InfoRow label="Fecha de Emisión" value={mm?.emissionDate} />
          <InfoRow label="Fecha de Expiración" value={mm?.expirationDate} />
          {ageCheck && <InfoRow label="Mayor de Edad" value={ageCheck.underage ? `No (menor de ${ageCheck.ageThreshold || 18})` : `Sí (mayor de ${ageCheck.ageThreshold || 18})`} />}
        </Section>

        {/* Reconocimiento Facial */}
        <Section title="Reconocimiento Facial" icon={<svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}>
          {facematch ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Resultado</span>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${facematch.status === "OK" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {facematch.status === "OK" ? "Documento y selfie coinciden" : facematch.status}
                </span>
              </div>
              {facematch.score !== undefined && (
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Similitud</span>
                    <span className="font-bold text-gray-900 text-lg">{facematch.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className={`h-3 rounded-full ${facematch.score >= 80 ? "bg-green-500" : facematch.score >= 60 ? "bg-yellow-500" : "bg-red-500"}`} style={{ width: `${facematch.score}%` }} />
                  </div>
                </div>
              )}
              <InfoRow label="Edad estimada (selfie)" value={facematch.ageFromSelfie ? `${facematch.ageFromSelfie} años` : undefined} />
            </div>
          ) : <p className="text-gray-400 text-sm">Sin datos de reconocimiento facial</p>}
        </Section>
      </div>

      {/* Datos de Contacto */}
      <Section title="Datos de Contacto" icon={<svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InfoRow label="Teléfono" value={record.telefono} />
          <InfoRow label="Email" value={record.email} />
          <InfoRow label="Dirección" value={record.direccion} />
          <InfoRow label="Ocupación" value={record.ocupacion} />
        </div>
      </Section>

      {/* Compliance */}
      <Section title="Información de Compliance" icon={<svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <div className="flex justify-between text-sm py-2 border-b border-gray-50">
            <span className="text-gray-500">PEP</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${record.pep ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>{record.pep ? "SÍ" : "NO"}</span>
          </div>
          <InfoRow label="Nivel de Riesgo" value={record.nivelRiesgo.toUpperCase()} />
          <InfoRow label="Origen de Fondos" value={record.origenFondos} />
          <InfoRow label="Detalle Origen" value={record.origenFondosDetalle} />
          <InfoRow label="Propósito de la Relación" value={record.propositoRelacion} />
          <InfoRow label="Actividad Económica" value={record.actividadEconomica} />
          <InfoRow label="Ingresos Mensuales" value={record.ingresosMensuales} />
          <InfoRow label="Referencias Bancarias" value={record.referenciasBancarias} />
        </div>
      </Section>

      {/* Reforzada */}
      {record.tipo === "reforzada" && (
        <Section title="Debida Diligencia Reforzada (EDD)" icon={<svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <InfoRow label="Fuente de Riqueza" value={record.fuenteRiqueza} />
            <InfoRow label="Estructura de Propiedad" value={record.estructuraPropiedad} />
            <InfoRow label="Frecuencia de Monitoreo" value={record.frecuenciaMonitoreo} />
            <InfoRow label="Justificación de la Relación" value={record.justificacionRelacion} />
            <InfoRow label="Aprobado Por" value={record.aprobadoPor || "Pendiente"} />
          </div>
        </Section>
      )}

      {/* Watchlists */}
      <Section
        title={`Screening de Listas (${watchlists.length} verificadas)`}
        icon={<svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
        badge={<span className={`px-3 py-1 rounded-full text-xs font-bold ${record.watchlistHits > 0 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>{record.watchlistHits > 0 ? `${record.watchlistHits} COINCIDENCIA(S)` : "SIN COINCIDENCIAS"}</span>}
      >
        {watchlists.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b"><tr>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">Lista</th>
                <th className="text-center px-3 py-2 font-semibold text-gray-600">Resultado</th>
                <th className="text-left px-3 py-2 font-semibold text-gray-600">Fecha</th>
              </tr></thead>
              <tbody>
                {watchlists.map((wl: Record<string, unknown>, i: number) => {
                  const name = (wl.watchlist as Record<string, string>)?.name || (wl as Record<string, string>).source || `Lista ${i+1}`;
                  const hasHit = wl.searchResult !== null && wl.searchResult !== undefined;
                  const found = (wl as Record<string, boolean>).found;
                  const isHit = hasHit || found === true;
                  const searchedAt = (wl as Record<string, string>).searchedAt;
                  return (
                    <tr key={i} className={`border-b border-gray-50 ${isHit ? "bg-red-50" : ""}`}>
                      <td className="px-3 py-2 text-gray-900">{name}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isHit ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
                          {isHit ? "COINCIDENCIA" : "LIMPIO"}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-gray-500">{searchedAt ? new Date(searchedAt).toLocaleString("es-PA") : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center py-4">No se ejecutó screening de listas</p>
        )}

        {/* KYC Investigation results (manual screening) */}
        {kycInvestigation && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Investigación KYC Automática</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-gray-900">{kycInvestigation.riskScore}/100</p>
                <p className="text-xs text-gray-500">Score</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <p className={`text-lg font-bold ${kycInvestigation.riskLevel === "bajo" ? "text-green-600" : kycInvestigation.riskLevel === "medio" ? "text-yellow-600" : "text-red-600"}`}>{kycInvestigation.riskLevel?.toUpperCase()}</p>
                <p className="text-xs text-gray-500">Nivel</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <p className={`text-lg font-bold ${kycInvestigation.ofac?.found ? "text-red-600" : "text-green-600"}`}>{kycInvestigation.ofac?.found ? "SÍ" : "NO"}</p>
                <p className="text-xs text-gray-500">OFAC</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <p className={`text-lg font-bold ${kycInvestigation.pep?.isPep ? "text-red-600" : "text-green-600"}`}>{kycInvestigation.pep?.isPep ? "SÍ" : "NO"}</p>
                <p className="text-xs text-gray-500">PEP</p>
              </div>
            </div>
            {kycInvestigation.recomendacion && (
              <p className="text-sm text-gray-600 mt-3 bg-gray-50 p-3 rounded-lg">{kycInvestigation.recomendacion}</p>
            )}
          </div>
        )}
      </Section>

      {/* Photos */}
      {(selfieUrl || photos.length > 0) && (
        <Section title="Documentos y Selfie" icon={<svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}>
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
            {photos.map((photoUrl: string, i: number) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-600 mb-2">Cédula - {i === 0 ? "Frente" : "Reverso"}</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  <img src={photoUrl} alt={`Documento ${i+1}`} className="w-full h-auto object-contain max-h-72" />
                </div>
                <a href={photoUrl} download={`cedula-${i === 0 ? "frente" : "reverso"}.jpeg`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-gold-600 hover:text-gold-800 font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Descargar
                </a>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Device */}
      {device && (
        <Section title="Dispositivo y Origen" icon={<svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
            <InfoRow label="Navegador" value={device.browser ? `${device.browser.name} ${device.browser.version}` : undefined} />
            <InfoRow label="Sistema Operativo" value={device.os ? `${device.os.name} ${device.os.version}` : undefined} />
            <InfoRow label="Dispositivo" value={device.device ? `${device.device.vendor} ${device.device.model}` : undefined} />
            <InfoRow label="Dirección IP" value={device.ip} />
            <InfoRow label="Plataforma" value={device.app?.platform} />
            <InfoRow label="Versión SDK" value={device.app?.version} />
          </div>
        </Section>
      )}

      {/* Verification Info */}
      <Section title="Información de la Verificación" icon={<svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
          <InfoRow label="ID DDC (ZD)" value={record.id} />
          <InfoRow label="MetaMap Verification ID" value={record.metamapVerificationId} />
          <InfoRow label="MetaMap Identity ID" value={record.metamapIdentityId} />
          <InfoRow label="Estado MetaMap" value={record.metamapStatus} />
          <InfoRow label="Fecha de Creación" value={formatDate(record.createdAt)} />
          <InfoRow label="Fecha de Completado" value={record.completedAt ? formatDate(record.completedAt) : undefined} />
          <InfoRow label="Creado por" value={record.user ? `${record.user.name} (${record.user.email})` : undefined} />
        </div>
      </Section>

      {/* Change History */}
      {changeLog.length > 0 && (
        <Section title="Historial de Cambios" icon={<svg className="w-5 h-5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold text-gray-600">Campo</th>
                  <th className="text-left px-3 py-2 font-semibold text-gray-600">Valor Anterior</th>
                  <th className="text-left px-3 py-2 font-semibold text-gray-600">Valor Nuevo</th>
                  <th className="text-left px-3 py-2 font-semibold text-gray-600">Usuario</th>
                  <th className="text-left px-3 py-2 font-semibold text-gray-600">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {changeLog.map((log) => (
                  <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-900">{log.campo}</td>
                    <td className="px-3 py-2 text-red-600">{log.valorAnterior || "-"}</td>
                    <td className="px-3 py-2 text-green-600">{log.valorNuevo || "-"}</td>
                    <td className="px-3 py-2 text-gray-600">{log.user?.name || log.user?.email || "-"}</td>
                    <td className="px-3 py-2 text-gray-500">{formatDate(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
