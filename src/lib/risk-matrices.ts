// Matrices de riesgo pre-configuradas por sector
// Basado en: Ley 23/2015 Panamá, Guía GAFILAT para APNFD,
// Guía UAF Panamá para Zonas Francas, Recomendaciones GAFI

export interface RiskFactorTemplate {
  factor: string;
  categoria: "cliente" | "geografico" | "producto" | "canal";
  probabilidad: number; // 1-5
  impacto: number; // 1-5
  mitigacion: string;
}

export interface SectorRiskMatrix {
  sector: string;
  sectorLabel: string;
  descripcion: string;
  factores: RiskFactorTemplate[];
}

// ============================================================
// SECTOR INMOBILIARIO
// ============================================================
export const INMOBILIARIA: SectorRiskMatrix = {
  sector: "inmobiliaria",
  sectorLabel: "Sector Inmobiliario",
  descripcion: "Matriz de riesgo para agencias inmobiliarias, promotoras y corredores de bienes raíces según Ley 23/2015 y guías GAFI para el sector inmobiliario.",
  factores: [
    // Cliente
    { factor: "Cliente PEP (Persona Expuesta Políticamente)", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Aplicar DDC Reforzada. Verificar origen de fondos. Aprobación del Oficial de Cumplimiento." },
    { factor: "Cliente con antecedentes en listas de sanciones (OFAC, ONU)", categoria: "cliente", probabilidad: 3, impacto: 5, mitigacion: "Screening obligatorio contra listas OFAC/ONU/UE. No establecer relación si hay coincidencia confirmada." },
    { factor: "Comprador que utiliza terceros o testaferros", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Identificar beneficiario final real. Solicitar declaración jurada de beneficiario final." },
    { factor: "Cliente que paga en efectivo montos superiores a $10,000", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Generar ROE. Documentar justificación del pago en efectivo. Verificar origen de fondos." },
    { factor: "Comprador que adquiere múltiples propiedades en corto tiempo", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Monitoreo de frecuencia de compras. Solicitar justificación económica." },
    { factor: "Cliente persona jurídica con estructura accionaria opaca", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Identificar beneficiarios finales. Solicitar certificado de acciones y acta de junta directiva." },
    { factor: "Cliente sin actividad económica coherente con el monto de la transacción", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Verificar coherencia entre perfil económico y monto de la operación. Solicitar documentación de ingresos." },
    { factor: "Cliente reacio a proporcionar información o documentación", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Documentar la negativa. Evaluar si procede ROS. No establecer relación si persiste." },
    // Geográfico
    { factor: "Transacción con fondos provenientes de país de alto riesgo GAFI", categoria: "geografico", probabilidad: 3, impacto: 5, mitigacion: "DDC Reforzada obligatoria. Verificar origen y trazabilidad de fondos internacionales." },
    { factor: "Propiedad ubicada en zona de alta incidencia delictiva", categoria: "geografico", probabilidad: 3, impacto: 3, mitigacion: "Monitoreo especial. Verificar antecedentes del vendedor y del inmueble." },
    { factor: "Comprador extranjero sin residencia en Panamá", categoria: "geografico", probabilidad: 3, impacto: 3, mitigacion: "Solicitar documentación adicional del país de origen. Verificar fuente de fondos." },
    { factor: "Fondos provenientes de paraísos fiscales o jurisdicciones opacas", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada. Documentar cadena de transferencias. Consultar con Oficial de Cumplimiento." },
    // Producto
    { factor: "Compraventa de inmuebles de alto valor (>$500,000)", categoria: "producto", probabilidad: 4, impacto: 4, mitigacion: "DDC Estándar mínima. Verificar origen de fondos para montos elevados." },
    { factor: "Sobrevaloración o subvaloración intencional del inmueble", categoria: "producto", probabilidad: 3, impacto: 5, mitigacion: "Solicitar avalúo independiente. Comparar con precios de mercado. Documentar diferencias." },
    { factor: "Operaciones de compra-venta sucesivas del mismo inmueble", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Verificar historial de la propiedad. Documentar justificación de reventa rápida." },
    { factor: "Arrendamiento con pagos anticipados inusualmente altos", categoria: "producto", probabilidad: 3, impacto: 3, mitigacion: "Verificar coherencia con el mercado. Solicitar justificación del adelanto." },
    { factor: "Uso de fideicomisos para adquisición de bienes raíces", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Identificar fideicomitente y beneficiario. Verificar propósito del fideicomiso." },
    // Canal
    { factor: "Transacción realizada completamente a distancia sin presencia física", categoria: "canal", probabilidad: 3, impacto: 3, mitigacion: "Verificación de identidad reforzada (MetaMap). Solicitar documentación certificada." },
    { factor: "Pago mediante transferencia desde múltiples cuentas bancarias", categoria: "canal", probabilidad: 3, impacto: 4, mitigacion: "Solicitar justificación de uso de múltiples cuentas. Verificar titularidad." },
    { factor: "Uso de criptoactivos para pago de bienes inmuebles", categoria: "canal", probabilidad: 3, impacto: 5, mitigacion: "DDC Reforzada. Verificar origen de criptoactivos. Documentar wallet y exchange utilizado." },
  ],
};

// ============================================================
// SECTOR MARÍTIMO
// ============================================================
export const MARITIMO: SectorRiskMatrix = {
  sector: "maritimo",
  sectorLabel: "Sector Marítimo",
  descripcion: "Matriz de riesgo para empresas del sector marítimo: navieras, agencias de naves, registros de buques, servicios portuarios. Basado en evaluación de riesgo de Panamá y guías GAFI.",
  factores: [
    // Cliente
    { factor: "Propietario de embarcación con estructura corporativa compleja (múltiples capas)", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Identificar beneficiario final real. Solicitar organigrama corporativo completo." },
    { factor: "Armador o naviero PEP o vinculado a PEP", categoria: "cliente", probabilidad: 3, impacto: 5, mitigacion: "DDC Reforzada. Aprobación de alta gerencia. Monitoreo continuo." },
    { factor: "Cliente que registra embarcación bajo bandera de conveniencia sin justificación operativa", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Verificar razón comercial del registro. Documentar operaciones reales de la embarcación." },
    { factor: "Tripulación o personal clave en listas de sanciones", categoria: "cliente", probabilidad: 3, impacto: 5, mitigacion: "Screening OFAC/ONU de toda tripulación clave. Monitoreo periódico." },
    { factor: "Cambio frecuente de nombre o bandera de la embarcación", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Investigar historial completo de la embarcación. Documentar razones de cambios." },
    { factor: "Cliente sin historial marítimo previo adquiriendo embarcaciones costosas", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Verificar experiencia y capacidad financiera. DDC Estándar mínima." },
    // Geográfico
    { factor: "Embarcación que opera en rutas de alto riesgo de narcotráfico", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "Monitoreo de rutas. Verificar carga y puertos de escala. DDC Reforzada." },
    { factor: "Propietario domiciliado en jurisdicción de alto riesgo GAFI", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada obligatoria. Verificar origen de fondos y legitimidad comercial." },
    { factor: "Embarcación que transita por zonas de conflicto o bajo embargo", categoria: "geografico", probabilidad: 3, impacto: 5, mitigacion: "Verificar contra listas de embargo. Documentar necesidad operativa." },
    { factor: "Puertos de escala en países bajo sanciones internacionales", categoria: "geografico", probabilidad: 3, impacto: 5, mitigacion: "Screening de puertos contra lista de sanciones. Prohibir escalas en puertos sancionados." },
    // Producto
    { factor: "Registro de embarcaciones de alto tonelaje sin actividad comercial aparente", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Verificar actividad operativa real. Solicitar contratos de fletamento o carga." },
    { factor: "Pago de tarifas portuarias o registrales en efectivo", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Generar ROE si supera $10,000. Verificar origen de fondos." },
    { factor: "Transferencia de propiedad de embarcaciones entre partes relacionadas", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Verificar valor de mercado. Documentar relación entre partes y justificación." },
    { factor: "Servicios de intermediación marítima sin contrato formal", categoria: "producto", probabilidad: 3, impacto: 3, mitigacion: "Exigir contratos formales. Documentar servicios prestados." },
    // Canal
    { factor: "Instrucciones de pago a través de terceros no relacionados", categoria: "canal", probabilidad: 4, impacto: 4, mitigacion: "Identificar al tercero pagador. Verificar relación con el cliente." },
    { factor: "Uso de cuentas offshore para pagos de servicios marítimos", categoria: "canal", probabilidad: 4, impacto: 4, mitigacion: "Verificar legitimidad de la cuenta offshore. Documentar cadena de pagos." },
    { factor: "Comunicaciones solo vía intermediarios sin contacto directo con propietario", categoria: "canal", probabilidad: 3, impacto: 3, mitigacion: "Solicitar contacto directo con beneficiario final. Documentar cadena de representación." },
  ],
};

// ============================================================
// ZONAS FRANCAS
// ============================================================
export const ZONA_FRANCA: SectorRiskMatrix = {
  sector: "zona_franca",
  sectorLabel: "Zonas Francas",
  descripcion: "Matriz de riesgo para empresas operando en zonas francas de Panamá. Basado en la Guía de Análisis y Gestión de Riesgo del MEF para Zonas Francas y recomendaciones GAFI sobre comercio.",
  factores: [
    // Cliente
    { factor: "Empresa con estructura accionaria opaca o uso de acciones al portador", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Identificar beneficiarios finales. Prohibir acciones al portador sin custodia." },
    { factor: "Cliente PEP como beneficiario final de empresa en zona franca", categoria: "cliente", probabilidad: 3, impacto: 5, mitigacion: "DDC Reforzada. Aprobación del Oficial de Cumplimiento." },
    { factor: "Empresa recién constituida sin historial comercial", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Verificar plan de negocios. Monitoreo intensificado los primeros 12 meses." },
    { factor: "Empresa con actividad comercial inconsistente con productos declarados", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Verificar coherencia entre actividad declarada y operaciones reales. Solicitar facturas y documentos de transporte." },
    { factor: "Múltiples empresas del mismo beneficiario final en la zona franca", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Mapear estructura del grupo. Verificar justificación comercial de cada empresa." },
    // Geográfico
    { factor: "Comercio con países de alto riesgo GAFI", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada. Verificar legitimidad de la transacción comercial." },
    { factor: "Re-exportación a destinos en listas de embargo", categoria: "geografico", probabilidad: 3, impacto: 5, mitigacion: "Verificar destino final de mercancía. Prohibir comercio con países embargados." },
    { factor: "Triangulación comercial con jurisdicciones opacas", categoria: "geografico", probabilidad: 4, impacto: 4, mitigacion: "Verificar ruta comercial y justificación. Documentar origen y destino real." },
    { factor: "Proveedor ubicado en zona de conflicto", categoria: "geografico", probabilidad: 3, impacto: 4, mitigacion: "Verificar legitimidad del proveedor. DDC del proveedor." },
    // Producto
    { factor: "Sobrefacturación o subfacturación de mercancías", categoria: "producto", probabilidad: 4, impacto: 5, mitigacion: "Comparar precios con mercado internacional. Solicitar valuación independiente si hay discrepancia >20%." },
    { factor: "Comercio de bienes de doble uso (tecnología, químicos)", categoria: "producto", probabilidad: 3, impacto: 5, mitigacion: "Verificar licencias de exportación. Cumplir con controles de proliferación." },
    { factor: "Mercancía que no transita físicamente por la zona franca (phantom shipments)", categoria: "producto", probabilidad: 4, impacto: 5, mitigacion: "Verificar tránsito físico. Solicitar documentos de aduana, BL, guías aéreas." },
    { factor: "Volumen de operaciones inconsistente con capacidad de almacenamiento", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Verificar capacidad logística real. Comparar con volúmenes declarados." },
    { factor: "Productos de alto valor y bajo volumen (electrónica, joyería)", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "Verificar precios contra mercado. Monitoreo de frecuencia de operaciones." },
    // Canal
    { factor: "Pagos a través de empresas intermediarias sin relación comercial evidente", categoria: "canal", probabilidad: 4, impacto: 4, mitigacion: "Identificar al pagador final. Verificar relación comercial documentada." },
    { factor: "Uso intensivo de efectivo en operaciones comerciales", categoria: "canal", probabilidad: 4, impacto: 4, mitigacion: "Generar ROE. Limitar operaciones en efectivo. Verificar origen." },
    { factor: "Transferencias internacionales fraccionadas para evadir umbrales", categoria: "canal", probabilidad: 4, impacto: 5, mitigacion: "Monitorear patrones de fraccionamiento (structuring). Generar ROS si se confirma." },
  ],
};

// ============================================================
// CASINOS Y JUEGOS DE AZAR
// ============================================================
export const CASINOS: SectorRiskMatrix = {
  sector: "casinos",
  sectorLabel: "Casinos y Juegos de Azar",
  descripcion: "Matriz de riesgo para casinos, salas de juego, apuestas deportivas y juegos de azar. Sector de muy alto riesgo según GAFI y UAF Panamá.",
  factores: [
    // Cliente
    { factor: "Jugador que convierte efectivo en fichas sin jugar y luego canjea", categoria: "cliente", probabilidad: 5, impacto: 5, mitigacion: "Monitoreo en tiempo real de conversión fichas/efectivo. Generar ROS si no hay actividad de juego." },
    { factor: "Cliente PEP frecuentando el casino con apuestas altas", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada obligatoria. Registro de todas las transacciones del PEP." },
    { factor: "Jugador que utiliza múltiples identidades o documentos", categoria: "cliente", probabilidad: 3, impacto: 5, mitigacion: "Verificación biométrica obligatoria (MetaMap). Alertar al Oficial de Cumplimiento." },
    { factor: "Cliente que solicita cheques del casino sin haber jugado lo equivalente", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Comparar monto de cheques con registro de juego. Generar ROS si hay discrepancia." },
    { factor: "Jugador que compra fichas de otros jugadores", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Prohibir transferencia de fichas entre jugadores. Registrar toda transacción P2P." },
    { factor: "Cliente que realiza depósitos frecuentes justo bajo el umbral de reporte", categoria: "cliente", probabilidad: 5, impacto: 5, mitigacion: "Monitoreo de fraccionamiento (structuring). Generar ROS. Acumular transacciones en 24h." },
    { factor: "Grupo de personas que juegan coordinadamente (collusion)", categoria: "cliente", probabilidad: 3, impacto: 4, mitigacion: "Monitoreo de patrones de juego grupal. Verificar relación entre jugadores." },
    // Geográfico
    { factor: "Jugador proveniente de país de alto riesgo GAFI", categoria: "geografico", probabilidad: 3, impacto: 5, mitigacion: "DDC Reforzada. Verificar fuente de fondos. Límites de apuesta." },
    { factor: "Transferencias de fondos desde jurisdicciones opacas para crédito de casino", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "Verificar origen de transferencia. DDC Reforzada. Posible ROS." },
    { factor: "Casino ubicado en zona fronteriza o de alta incidencia delictiva", categoria: "geografico", probabilidad: 4, impacto: 4, mitigacion: "Controles reforzados de acceso. Monitoreo de video 24/7. Coordinación con autoridades." },
    // Producto
    { factor: "Operaciones en efectivo superiores a $10,000", categoria: "producto", probabilidad: 5, impacto: 4, mitigacion: "ROE obligatorio. Identificación completa del cliente. Registro en sistema AML." },
    { factor: "Apuestas deportivas online con fondos no verificados", categoria: "producto", probabilidad: 4, impacto: 4, mitigacion: "KYC obligatorio para cuentas online. Verificar método de pago." },
    { factor: "Máquinas tragamonedas utilizadas para lavar pequeñas cantidades repetidamente", categoria: "producto", probabilidad: 4, impacto: 3, mitigacion: "Monitoreo de patrones de inserción de efectivo en máquinas. Alertas por volumen inusual." },
    { factor: "Torneos de poker con buy-ins elevados", categoria: "producto", probabilidad: 3, impacto: 4, mitigacion: "DDC de todos los participantes con buy-in >$5,000. Verificar origen de fondos." },
    { factor: "Créditos de casino (markers) sin verificación de capacidad de pago", categoria: "producto", probabilidad: 3, impacto: 5, mitigacion: "Verificar historial crediticio. Establecer límites de crédito basados en perfil económico." },
    // Canal
    { factor: "Uso de criptoactivos para depósitos en plataformas de juego online", categoria: "canal", probabilidad: 4, impacto: 5, mitigacion: "KYC obligatorio para crypto. Verificar origen de fondos. Implementar travel rule." },
    { factor: "Agentes o junket operators que traen jugadores VIP", categoria: "canal", probabilidad: 4, impacto: 5, mitigacion: "DDC del junket operator. Verificar licencia. Monitoreo de todos los jugadores referidos." },
    { factor: "Plataforma de juego online sin controles de geolocalización", categoria: "canal", probabilidad: 3, impacto: 4, mitigacion: "Implementar geolocalización. Bloquear acceso desde jurisdicciones prohibidas." },
  ],
};

// ============================================================
// ABOGADOS Y SERVICIOS LEGALES
// ============================================================
export const ABOGADOS: SectorRiskMatrix = {
  sector: "abogados",
  sectorLabel: "Abogados y Servicios Legales",
  descripcion: "Matriz de riesgo para firmas de abogados, notarías y servicios legales como SONF según Ley 23/2015 de Panamá.",
  factores: [
    { factor: "Cliente que solicita constitución de sociedades con acciones al portador", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Verificar propósito. Identificar beneficiario final. Custodiar acciones según ley." },
    { factor: "Cliente PEP solicitando servicios de estructuración patrimonial", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada. Aprobación del socio principal. Documentar origen de patrimonio." },
    { factor: "Cliente que solicita anonimato o uso de testaferros", categoria: "cliente", probabilidad: 5, impacto: 5, mitigacion: "Declinar el servicio. Generar ROS. Documentar la solicitud." },
    { factor: "Constitución de fundaciones de interés privado sin propósito claro", categoria: "producto", probabilidad: 4, impacto: 4, mitigacion: "Documentar propósito de la fundación. Identificar fundador y beneficiarios." },
    { factor: "Compraventa de sociedades existentes (shelf companies)", categoria: "producto", probabilidad: 4, impacto: 5, mitigacion: "DDC del comprador y vendedor. Verificar historial de la sociedad." },
    { factor: "Servicios fiduciarios para manejo de activos de origen no documentado", categoria: "producto", probabilidad: 4, impacto: 5, mitigacion: "Verificar origen de activos. DDC Reforzada. Documentación completa de fondos." },
    { factor: "Fondos recibidos de jurisdicciones de alto riesgo", categoria: "geografico", probabilidad: 4, impacto: 5, mitigacion: "DDC Reforzada. Verificar trazabilidad de fondos." },
    { factor: "Manejo de cuenta de custodia (escrow) con fondos de terceros", categoria: "canal", probabilidad: 3, impacto: 4, mitigacion: "Identificar origen y destino de fondos. Documentar propósito de custodia." },
  ],
};

// ============================================================
// CONTADORES Y AUDITORES
// ============================================================
export const CONTADORES: SectorRiskMatrix = {
  sector: "contadores",
  sectorLabel: "Contadores y Auditores",
  descripcion: "Matriz de riesgo para firmas de contabilidad y auditoría como SONF.",
  factores: [
    { factor: "Cliente con estados financieros inconsistentes con operaciones reales", categoria: "cliente", probabilidad: 4, impacto: 4, mitigacion: "Documentar inconsistencias. Solicitar aclaraciones. Evaluar ROS." },
    { factor: "Cliente que solicita estructurar transacciones para evadir reportes", categoria: "cliente", probabilidad: 4, impacto: 5, mitigacion: "Declinar la solicitud. Generar ROS. Documentar." },
    { factor: "Asesoría fiscal para entidades en jurisdicciones opacas", categoria: "geografico", probabilidad: 3, impacto: 4, mitigacion: "DDC del cliente y la entidad offshore. Verificar propósito fiscal legítimo." },
    { factor: "Preparación de declaraciones con ingresos no documentados", categoria: "producto", probabilidad: 4, impacto: 5, mitigacion: "Solicitar documentación de respaldo. No preparar declaraciones sin soporte." },
  ],
};

// Mapa de todos los sectores
export const SECTOR_RISK_MATRICES: Record<string, SectorRiskMatrix> = {
  inmobiliaria: INMOBILIARIA,
  maritimo: MARITIMO,
  zona_franca: ZONA_FRANCA,
  casinos: CASINOS,
  abogados: ABOGADOS,
  contadores: CONTADORES,
};

export const SECTOR_LABELS: Record<string, string> = {
  inmobiliaria: "Inmobiliaria",
  maritimo: "Marítimo",
  zona_franca: "Zona Franca",
  casinos: "Casinos y Juegos de Azar",
  abogados: "Abogados y Servicios Legales",
  contadores: "Contadores y Auditores",
  fiduciaria: "Fiduciaria",
  plataforma: "Plataforma",
  otro: "Otro",
};

export function getSectorMatrix(sector: string): SectorRiskMatrix | null {
  return SECTOR_RISK_MATRICES[sector] || null;
}

export function getAllSectors(): string[] {
  return Object.keys(SECTOR_RISK_MATRICES);
}
