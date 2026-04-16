import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const role = (session.user as any).role;
  if (role !== "super_admin") {
    return Response.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const [totalTenants, totalUsers, totalKYC, totalKYB] = await Promise.all([
    prisma.tenant.count(),
    prisma.user.count(),
    prisma.metaMapVerification.count(),
    prisma.metaMapBusinessVerification.count(),
  ]);

  return Response.json({
    totalTenants,
    totalUsers,
    totalKYC,
    totalKYB,
  });
}
