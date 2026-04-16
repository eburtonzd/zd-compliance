// Base de datos de Personas Expuestas Políticamente (PEP) de Panamá
// y países de alto riesgo según GAFI/FATF y UAF Panamá

export const PEP_CARGOS_PANAMA = [
  "Presidente de la República",
  "Vicepresidente de la República",
  "Ministro de Estado",
  "Viceministro de Estado",
  "Magistrado de la Corte Suprema de Justicia",
  "Procurador General de la Nación",
  "Procurador de la Administración",
  "Contralor General de la República",
  "Subcontralor General",
  "Defensor del Pueblo",
  "Magistrado del Tribunal Electoral",
  "Diputado de la Asamblea Nacional",
  "Director General de la Autoridad del Canal de Panamá",
  "Superintendente de Bancos",
  "Superintendente del Mercado de Valores",
  "Director de la UAF",
  "Embajador",
  "Cónsul General",
  "Director General de Aduanas",
  "Director General de Ingresos (DGI)",
  "Alcalde",
  "Representante de Corregimiento",
  "Gobernador de Provincia",
  "Fiscal Superior",
  "Director de la CSS",
  "Rector de Universidad Pública",
  "Miembro de Junta Directiva de Empresa Estatal",
  "Alto Oficial de las Fuerzas de Seguridad",
  "Director del SPI",
  "Director del SENAFRONT",
  "Director del SMN",
  "Administrador de la ATTT",
  "Director de la AMP",
  "Secretario General del Gabinete",
];

// Países de alto riesgo según GAFI/FATF (lista actualizada)
export const PAISES_ALTO_RIESGO_GAFI = [
  "Corea del Norte",
  "Irán",
  "Myanmar",
  "Siria",
];

// Países bajo monitoreo intensificado GAFI
export const PAISES_MONITOREO_GAFI = [
  "Albania",
  "Barbados",
  "Burkina Faso",
  "Camerún",
  "Croacia",
  "Haití",
  "Jamaica",
  "Jordania",
  "Mali",
  "Mozambique",
  "Nigeria",
  "Filipinas",
  "República Democrática del Congo",
  "Senegal",
  "Sudáfrica",
  "Sudán del Sur",
  "Tanzania",
  "Turquía",
  "Uganda",
  "Vietnam",
  "Yemen",
];

// Países con paraísos fiscales o jurisdicciones de riesgo
export const JURISDICCIONES_RIESGO = [
  "Islas Caimán",
  "Islas Vírgenes Británicas",
  "Bermudas",
  "Jersey",
  "Guernsey",
  "Isla de Man",
  "Liechtenstein",
  "Mónaco",
  "Andorra",
  "Bahamas",
  "Belice",
  "Seychelles",
  "Mauricio",
  "Vanuatu",
  "Samoa",
  "Islas Marshall",
  "Islas Cook",
];

// Actividades económicas de alto riesgo según UAF Panamá
export const ACTIVIDADES_ALTO_RIESGO = [
  "Casas de cambio",
  "Casinos y juegos de azar",
  "Remesadoras de dinero",
  "Bienes raíces / inmobiliaria",
  "Compraventa de metales preciosos",
  "Compraventa de piedras preciosas",
  "Comercio de armas",
  "Compraventa de obras de arte",
  "Compraventa de vehículos de lujo",
  "Construcción",
  "Empresas de transferencia de fondos",
  "Organizaciones sin fines de lucro (alto riesgo)",
  "Criptoactivos / Exchanges",
  "Servicios legales offshore",
  "Servicios fiduciarios",
];

// Factores de riesgo para scoring
export interface RiskFactorScore {
  factor: string;
  categoria: "cliente" | "geografico" | "producto" | "transaccional";
  peso: number; // 1-10
  descripcion: string;
}

export const FACTORES_RIESGO_KYC: RiskFactorScore[] = [
  // Factores del cliente
  { factor: "PEP identificado", categoria: "cliente", peso: 9, descripcion: "La persona es o ha sido una Persona Expuesta Políticamente" },
  { factor: "Familiar de PEP", categoria: "cliente", peso: 7, descripcion: "La persona es familiar cercano de un PEP" },
  { factor: "Asociado de PEP", categoria: "cliente", peso: 6, descripcion: "La persona tiene asociación comercial con un PEP" },
  { factor: "Coincidencia en lista OFAC", categoria: "cliente", peso: 10, descripcion: "Coincidencia en la lista SDN de OFAC (sanciones)" },
  { factor: "Antecedentes adversos", categoria: "cliente", peso: 8, descripcion: "Se encontraron noticias o antecedentes adversos" },
  { factor: "Actividad económica de alto riesgo", categoria: "cliente", peso: 6, descripcion: "La actividad económica del cliente es de alto riesgo" },
  { factor: "Inconsistencia en documentación", categoria: "cliente", peso: 7, descripcion: "Documentos inconsistentes o incompletos" },

  // Factores geográficos
  { factor: "País de alto riesgo GAFI", categoria: "geografico", peso: 9, descripcion: "Nacional o residente de un país de alto riesgo según GAFI" },
  { factor: "País bajo monitoreo GAFI", categoria: "geografico", peso: 5, descripcion: "Nacional de un país bajo monitoreo intensificado GAFI" },
  { factor: "Jurisdicción de riesgo fiscal", categoria: "geografico", peso: 6, descripcion: "Vinculación con paraísos fiscales o jurisdicciones opacas" },
  { factor: "Múltiples nacionalidades sospechosas", categoria: "geografico", peso: 4, descripcion: "Múltiples nacionalidades en jurisdicciones de riesgo" },

  // Factores transaccionales
  { factor: "Operaciones inusuales", categoria: "transaccional", peso: 8, descripcion: "Patrón de operaciones inusual o sin justificación económica" },
  { factor: "Origen de fondos no justificado", categoria: "transaccional", peso: 8, descripcion: "No puede justificar el origen de los fondos" },
  { factor: "Monto elevado sin justificación", categoria: "transaccional", peso: 7, descripcion: "Montos que no corresponden con el perfil del cliente" },
];
