export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("es-PA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("es-PA", {
    style: "currency",
    currency,
  }).format(amount);
}

export function calcularNivelRiesgo(probabilidad: number, impacto: number): string {
  const score = probabilidad * impacto;
  if (score <= 6) return "bajo";
  if (score <= 15) return "medio";
  return "alto";
}

export function getRiskColor(nivel: string): string {
  switch (nivel) {
    case "bajo":
      return "bg-green-100 text-green-800";
    case "medio":
      return "bg-yellow-100 text-yellow-800";
    case "alto":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function getEstadoColor(estado: string): string {
  switch (estado) {
    case "completada":
      return "bg-green-100 text-green-800";
    case "en_proceso":
      return "bg-blue-100 text-blue-800";
    case "pendiente":
      return "bg-yellow-100 text-yellow-800";
    case "rechazada":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function getDDCTipoColor(tipo: string): string {
  switch (tipo) {
    case "simplificada": return "bg-blue-100 text-blue-800";
    case "estandar": return "bg-yellow-100 text-yellow-800";
    case "reforzada": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
}

export function getDDCEstadoColor(estado: string): string {
  switch (estado) {
    case "borrador": return "bg-gray-100 text-gray-600";
    case "en_proceso": return "bg-blue-100 text-blue-800";
    case "completada": return "bg-green-100 text-green-800";
    case "pendiente_aprobacion": return "bg-amber-100 text-amber-800";
    case "aprobada": return "bg-emerald-100 text-emerald-800";
    case "rechazada": return "bg-red-100 text-red-800";
    case "cancelada": return "bg-gray-100 text-gray-500";
    default: return "bg-gray-100 text-gray-800";
  }
}
