import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const tenantId = (session.user as Record<string, unknown>).tenantId as string;
  if (!tenantId) {
    return Response.json({ error: "Sin tenant asignado" }, { status: 403 });
  }

  const blocked = await requireModuleEnabled("matriz_riesgo");
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const sector = searchParams.get("sector");

  // If specific sector requested
  if (sector) {
    const matrix = await prisma.sectorRiskMatrix.findFirst({
      where: { sector, activo: true },
    });
    if (!matrix) {
      return Response.json({ error: "Sector no encontrado" }, { status: 404 });
    }
    return Response.json({
      sector: matrix.sector,
      sectorLabel: matrix.sectorLabel,
      descripcion: matrix.descripcion,
      factores: JSON.parse(matrix.factores),
    });
  }

  // Otherwise return the matrix for the tenant's sector
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { tipo: true },
  });

  if (!tenant) {
    return Response.json({ error: "Tenant no encontrado" }, { status: 404 });
  }

  const tenantMatrix = await prisma.sectorRiskMatrix.findFirst({
    where: { sector: tenant.tipo, activo: true },
  });

  const allMatrices = await prisma.sectorRiskMatrix.findMany({
    where: { activo: true },
    select: { sector: true },
  });

  return Response.json({
    tenantSector: tenant.tipo,
    tenantMatrix: tenantMatrix
      ? {
          sector: tenantMatrix.sector,
          sectorLabel: tenantMatrix.sectorLabel,
          descripcion: tenantMatrix.descripcion,
          factores: JSON.parse(tenantMatrix.factores),
        }
      : null,
    availableSectors: allMatrices.map((m) => m.sector),
  });
}
