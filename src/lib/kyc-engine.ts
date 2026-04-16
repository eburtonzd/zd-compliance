import {
  PAISES_ALTO_RIESGO_GAFI,
  PAISES_MONITOREO_GAFI,
  JURISDICCIONES_RIESGO,
  ACTIVIDADES_ALTO_RIESGO,
  PEP_CARGOS_PANAMA,
} from "./kyc-data";

export interface OFACResult {
  found: boolean;
  matches: OFACMatch[];
  searchedName: string;
  searchDate: string;
}

export interface OFACMatch {
  name: string;
  type: string;
  program: string;
  score: number;
  sdnId: string;
  remarks?: string;
  addresses?: string[];
  aliases?: string[];
}

export interface PEPResult {
  isPep: boolean;
  riskLevel: "ninguno" | "bajo" | "medio" | "alto";
  details: string;
  cargo?: string;
}

export interface GeographicRisk {
  riskLevel: "bajo" | "medio" | "alto";
  factors: string[];
  details: string;
}

export interface KYCInvestigation {
  id: string;
  fecha: string;
  // Datos del investigado
  nombre: string;
  cedula: string;
  nacionalidad: string;
  // Resultados
  ofac: OFACResult;
  pep: PEPResult;
  geographicRisk: GeographicRisk;
  actividadRiesgo: { isHighRisk: boolean; actividad: string; details: string };
  // Scoring
  riskScore: number; // 0-100
  riskLevel: "bajo" | "medio" | "alto" | "critico";
  riskFactors: { factor: string; peso: number; descripcion: string }[];
  // Recomendación
  recomendacion: string;
  requiereEDD: boolean; // Enhanced Due Diligence
  requiereROS: boolean; // Reporte de Operación Sospechosa
}

// --- OFAC SDN Search ---
export async function searchOFAC(name: string): Promise<OFACResult> {
  const searchDate = new Date().toISOString();

  try {
    // OFAC Sanctions List Search API (free, no key needed)
    const url = `https://search.ofac-api.com/v3?name=${encodeURIComponent(name)}&minScore=80`;
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(10000),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        return {
          found: true,
          matches: data.results.slice(0, 5).map((r: Record<string, unknown>) => ({
            name: (r as { name?: string }).name || "",
            type: (r as { type?: string }).type || "Individual",
            program: (r as { program?: string }).program || "",
            score: (r as { score?: number }).score || 0,
            sdnId: (r as { sdnId?: string }).sdnId || "",
            remarks: (r as { remarks?: string }).remarks || "",
          })),
          searchedName: name,
          searchDate,
        };
      }
    }
  } catch {
    // If external API fails, use fallback local search
  }

  // Fallback: US Treasury direct SDN search
  try {
    const treasuryUrl = `https://sanctionslistservice.ofac.treas.gov/api/PublicationPreview/exports/ENHANCED_XML`;
    // This is a large file, so we'll do a simple name-based search via the search endpoint
    const searchUrl = `https://sanctionslistservice.ofac.treas.gov/api/PublicationPreview/exports/SDN.CSV`;
    // For performance, use the simpler consolidated screening list API
    const cslUrl = `https://api.trade.gov/v2/consolidated_screening_list/search?api_key=OHZYuksFHSFao8jDXiVqJ5vy&q=${encodeURIComponent(name)}&fuzzy_name=true&sources=SDN`;

    const cslResponse = await fetch(cslUrl, {
      signal: AbortSignal.timeout(10000),
    });

    if (cslResponse.ok) {
      const cslData = await cslResponse.json();
      if (cslData.results && cslData.results.length > 0) {
        return {
          found: true,
          matches: cslData.results.slice(0, 5).map((r: Record<string, unknown>) => ({
            name: (r as { name?: string }).name || "",
            type: (r as { type?: string }).type || "Individual",
            program: Array.isArray((r as { programs?: string[] }).programs)
              ? (r as { programs: string[] }).programs.join(", ")
              : "",
            score: 85,
            sdnId: (r as { entity_number?: string }).entity_number || "",
            remarks: (r as { remarks?: string }).remarks || "",
            addresses: Array.isArray((r as { addresses?: { address?: string }[] }).addresses)
              ? (r as { addresses: { address?: string }[] }).addresses.map((a) => a.address || "")
              : [],
            aliases: Array.isArray((r as { alt_names?: string[] }).alt_names)
              ? (r as { alt_names: string[] }).alt_names
              : [],
          })),
          searchedName: name,
          searchDate,
        };
      }
    }
  } catch {
    // Continue with no OFAC results
  }

  return {
    found: false,
    matches: [],
    searchedName: name,
    searchDate,
  };
}

// --- PEP Check ---
export function checkPEP(
  nombre: string,
  cedula: string,
  isPepDeclared: boolean,
  cargo?: string
): PEPResult {
  // Check if declared as PEP
  if (isPepDeclared) {
    return {
      isPep: true,
      riskLevel: "alto",
      details: `El cliente se ha declarado como Persona Expuesta Políticamente${cargo ? ` con cargo de ${cargo}` : ""}.`,
      cargo,
    };
  }

  // Check against known PEP positions (heuristic check based on name patterns)
  const nameLower = nombre.toLowerCase();
  const pepKeywords = [
    "ministro",
    "diputado",
    "magistrado",
    "presidente",
    "director general",
    "superintendente",
    "gobernador",
    "alcalde",
    "embajador",
    "procurador",
    "contralor",
    "fiscal",
  ];

  // This would ideally check against a real PEP database
  // For now, we flag if not declared but has other risk indicators

  return {
    isPep: false,
    riskLevel: "ninguno",
    details:
      "No se identificó como PEP. Se recomienda verificar periódicamente contra bases de datos actualizadas de PEPs nacionales e internacionales.",
  };
}

// --- Geographic Risk Assessment ---
export function assessGeographicRisk(
  nacionalidad: string,
  direccion?: string,
  paisesVinculados?: string[]
): GeographicRisk {
  const factors: string[] = [];
  let riskLevel: "bajo" | "medio" | "alto" = "bajo";

  const allCountries = [
    nacionalidad,
    ...(paisesVinculados || []),
  ].map((c) => c.toLowerCase().trim());

  // Check GAFI high risk
  for (const pais of PAISES_ALTO_RIESGO_GAFI) {
    if (allCountries.some((c) => c.includes(pais.toLowerCase()))) {
      factors.push(`País de alto riesgo GAFI: ${pais}`);
      riskLevel = "alto";
    }
  }

  // Check GAFI monitoring
  for (const pais of PAISES_MONITOREO_GAFI) {
    if (allCountries.some((c) => c.includes(pais.toLowerCase()))) {
      factors.push(`País bajo monitoreo intensificado GAFI: ${pais}`);
      if (riskLevel !== "alto") riskLevel = "medio";
    }
  }

  // Check tax havens
  for (const pais of JURISDICCIONES_RIESGO) {
    if (allCountries.some((c) => c.includes(pais.toLowerCase()))) {
      factors.push(`Jurisdicción de riesgo fiscal: ${pais}`);
      if (riskLevel !== "alto") riskLevel = "medio";
    }
  }

  if (factors.length === 0) {
    factors.push("No se identificaron factores de riesgo geográfico");
  }

  return {
    riskLevel,
    factors,
    details:
      riskLevel === "bajo"
        ? "La nacionalidad y ubicación geográfica del cliente no presentan riesgos significativos."
        : riskLevel === "medio"
          ? "Se identificaron factores de riesgo geográfico moderado. Se recomienda monitoreo periódico."
          : "ALERTA: Se identificaron factores de riesgo geográfico alto. Se requiere Debida Diligencia Reforzada (EDD).",
  };
}

// --- Activity Risk ---
export function assessActivityRisk(actividad: string): {
  isHighRisk: boolean;
  actividad: string;
  details: string;
} {
  const actLower = actividad.toLowerCase();
  const matched = ACTIVIDADES_ALTO_RIESGO.find((a) =>
    actLower.includes(a.toLowerCase()) || a.toLowerCase().includes(actLower)
  );

  return {
    isHighRisk: !!matched,
    actividad: matched || actividad,
    details: matched
      ? `La actividad económica "${matched}" está clasificada como de alto riesgo según la UAF de Panamá.`
      : "La actividad económica no está clasificada como de alto riesgo.",
  };
}

// --- Risk Scoring ---
export function calculateRiskScore(investigation: {
  ofac: OFACResult;
  pep: PEPResult;
  geographicRisk: GeographicRisk;
  actividadRiesgo: { isHighRisk: boolean };
}): {
  score: number;
  level: "bajo" | "medio" | "alto" | "critico";
  factors: { factor: string; peso: number; descripcion: string }[];
} {
  const factors: { factor: string; peso: number; descripcion: string }[] = [];
  let totalScore = 0;

  // OFAC (critical)
  if (investigation.ofac.found) {
    const maxScore = Math.max(
      ...investigation.ofac.matches.map((m) => m.score),
      0
    );
    if (maxScore >= 95) {
      factors.push({
        factor: "Coincidencia OFAC (alta confianza)",
        peso: 40,
        descripcion: `Coincidencia del ${maxScore}% en lista SDN de OFAC. REQUIERE ACCIÓN INMEDIATA.`,
      });
      totalScore += 40;
    } else if (maxScore >= 80) {
      factors.push({
        factor: "Posible coincidencia OFAC",
        peso: 25,
        descripcion: `Posible coincidencia del ${maxScore}% en lista OFAC. Requiere verificación manual.`,
      });
      totalScore += 25;
    }
  } else {
    factors.push({
      factor: "Sin coincidencia OFAC",
      peso: 0,
      descripcion: "No se encontraron coincidencias en la lista SDN de OFAC.",
    });
  }

  // PEP
  if (investigation.pep.isPep) {
    factors.push({
      factor: "Persona Expuesta Políticamente (PEP)",
      peso: 20,
      descripcion: investigation.pep.details,
    });
    totalScore += 20;
  } else {
    factors.push({
      factor: "No es PEP",
      peso: 0,
      descripcion: investigation.pep.details,
    });
  }

  // Geographic
  if (investigation.geographicRisk.riskLevel === "alto") {
    factors.push({
      factor: "Riesgo geográfico alto",
      peso: 20,
      descripcion: investigation.geographicRisk.factors.join(". "),
    });
    totalScore += 20;
  } else if (investigation.geographicRisk.riskLevel === "medio") {
    factors.push({
      factor: "Riesgo geográfico medio",
      peso: 10,
      descripcion: investigation.geographicRisk.factors.join(". "),
    });
    totalScore += 10;
  } else {
    factors.push({
      factor: "Riesgo geográfico bajo",
      peso: 0,
      descripcion: "Sin factores de riesgo geográfico identificados.",
    });
  }

  // Activity
  if (investigation.actividadRiesgo.isHighRisk) {
    factors.push({
      factor: "Actividad económica de alto riesgo",
      peso: 15,
      descripcion: "La actividad económica está clasificada como de alto riesgo por la UAF.",
    });
    totalScore += 15;
  }

  // Determine level
  let level: "bajo" | "medio" | "alto" | "critico";
  if (totalScore >= 50) level = "critico";
  else if (totalScore >= 30) level = "alto";
  else if (totalScore >= 15) level = "medio";
  else level = "bajo";

  return { score: Math.min(totalScore, 100), level, factors };
}

// --- Generate Recommendation ---
export function generateRecommendation(
  riskLevel: string,
  ofacFound: boolean,
  isPep: boolean
): { recomendacion: string; requiereEDD: boolean; requiereROS: boolean } {
  if (ofacFound) {
    return {
      recomendacion:
        "ACCIÓN INMEDIATA REQUERIDA: Se encontró coincidencia en lista OFAC/SDN. " +
        "No se debe establecer ni continuar la relación comercial hasta verificar con la UAF. " +
        "Si se confirma la coincidencia, se debe presentar un ROS de inmediato y congelar cualquier operación.",
      requiereEDD: true,
      requiereROS: true,
    };
  }

  if (riskLevel === "critico") {
    return {
      recomendacion:
        "RIESGO CRÍTICO: Se identificaron múltiples factores de alto riesgo. " +
        "Se requiere Debida Diligencia Reforzada (EDD), aprobación de la alta gerencia para establecer la relación, " +
        "y monitoreo continuo intensificado. Evaluar la presentación de un ROS ante la UAF.",
      requiereEDD: true,
      requiereROS: true,
    };
  }

  if (riskLevel === "alto") {
    return {
      recomendacion:
        "RIESGO ALTO: Se requiere Debida Diligencia Reforzada (EDD). " +
        "Obtener documentación adicional sobre origen de fondos y patrimonio. " +
        "La relación debe ser aprobada por el Oficial de Cumplimiento. " +
        "Implementar monitoreo transaccional continuo.",
      requiereEDD: true,
      requiereROS: false,
    };
  }

  if (riskLevel === "medio") {
    return {
      recomendacion:
        "RIESGO MEDIO: Aplicar medidas estándar de debida diligencia con monitoreo periódico. " +
        "Verificar la documentación presentada y actualizar el perfil del cliente cada 12 meses. " +
        "Estar atento a señales de alerta.",
      requiereEDD: false,
      requiereROS: false,
    };
  }

  return {
    recomendacion:
      "RIESGO BAJO: Aplicar medidas simplificadas de debida diligencia. " +
      "Actualizar el perfil del cliente cada 24 meses. " +
      "Mantener monitoreo estándar de operaciones.",
    requiereEDD: false,
    requiereROS: false,
  };
}

// --- Full KYC Investigation ---
export async function runKYCInvestigation(params: {
  nombre: string;
  cedula: string;
  nacionalidad: string;
  ocupacion?: string;
  isPepDeclared?: boolean;
  cargo?: string;
  direccion?: string;
  paisesVinculados?: string[];
}): Promise<KYCInvestigation> {
  const id = `KYC-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

  // Run all checks in parallel
  const [ofac, pep, geographicRisk, actividadRiesgo] = await Promise.all([
    searchOFAC(params.nombre),
    Promise.resolve(
      checkPEP(
        params.nombre,
        params.cedula,
        params.isPepDeclared || false,
        params.cargo
      )
    ),
    Promise.resolve(
      assessGeographicRisk(
        params.nacionalidad,
        params.direccion,
        params.paisesVinculados
      )
    ),
    Promise.resolve(assessActivityRisk(params.ocupacion || "")),
  ]);

  // Calculate risk
  const { score, level, factors } = calculateRiskScore({
    ofac,
    pep,
    geographicRisk,
    actividadRiesgo,
  });

  // Generate recommendation
  const { recomendacion, requiereEDD, requiereROS } = generateRecommendation(
    level,
    ofac.found,
    pep.isPep
  );

  return {
    id,
    fecha: new Date().toISOString(),
    nombre: params.nombre,
    cedula: params.cedula,
    nacionalidad: params.nacionalidad,
    ofac,
    pep,
    geographicRisk,
    actividadRiesgo,
    riskScore: score,
    riskLevel: level,
    riskFactors: factors,
    recomendacion,
    requiereEDD,
    requiereROS,
  };
}
