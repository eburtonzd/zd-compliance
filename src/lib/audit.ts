import { prisma } from "./prisma";

export async function logAudit(params: {
  action: string;
  module: string;
  userId: string;
  tenantId?: string;
  details?: string;
  ip?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        action: params.action,
        module: params.module,
        userId: params.userId,
        tenantId: params.tenantId || null,
        details: params.details || null,
        ip: params.ip || null,
      },
    });
  } catch (e) {
    console.error("Audit log error:", e);
  }
}
