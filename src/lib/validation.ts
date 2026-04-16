export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push("Mínimo 8 caracteres");
  if (!/[A-Z]/.test(password)) errors.push("Al menos una mayúscula");
  if (!/[a-z]/.test(password)) errors.push("Al menos una minúscula");
  if (!/[0-9]/.test(password)) errors.push("Al menos un número");
  return { valid: errors.length === 0, errors };
}

export function validateCedula(cedula: string): boolean {
  return /^[A-Z0-9]+-[0-9]+-[0-9]+$/.test(cedula) || /^[A-Z0-9]{6,15}$/.test(cedula);
}

export function sanitizeInput(input: string): string {
  return input.replace(/[<>'"]/g, "").trim();
}

const ALLOWED_FILE_TYPES = [
  "image/jpeg", "image/png", "image/gif", "image/webp",
  "application/pdf",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) return { valid: false, error: `Archivo muy grande. Máximo ${MAX_FILE_SIZE / 1024 / 1024}MB` };
  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const allowedExts = ["jpg", "jpeg", "png", "gif", "webp", "pdf", "doc", "docx"];
  if (!allowedExts.includes(ext)) return { valid: false, error: `Tipo de archivo no permitido: .${ext}` };
  return { valid: true };
}
