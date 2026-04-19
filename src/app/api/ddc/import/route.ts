import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireModuleEnabled } from "@/lib/platform-modules";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const tenantId = (session.user as any).tenantId;
  if (!tenantId) return Response.json({ error: "Sin tenant asignado" }, { status: 403 });

  const blocked = await requireModuleEnabled("dd_personas");
  if (blocked) return blocked;

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return Response.json({ error: "Archivo CSV requerido" }, { status: 400 });
    }

    const text = await file.text();
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

    if (lines.length < 2) {
      return Response.json({ error: "El archivo debe tener al menos una fila de datos" }, { status: 400 });
    }

    // Parse header
    const header = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/"/g, ""));
    const expectedColumns = ["nombre", "cedula", "nacionalidad", "telefono", "email", "tipo"];
    const missingCols = expectedColumns.filter((c) => !header.includes(c));
    if (missingCols.length > 0) {
      return Response.json({ error: `Columnas faltantes: ${missingCols.join(", ")}` }, { status: 400 });
    }

    const colIndex = Object.fromEntries(header.map((h, i) => [h, i]));
    const errors: string[] = [];
    let imported = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      try {
        const nombre = cols[colIndex["nombre"]] || "";
        const cedula = cols[colIndex["cedula"]] || "";
        const nacionalidad = cols[colIndex["nacionalidad"]] || "";
        const telefono = cols[colIndex["telefono"]] || "";
        const email = cols[colIndex["email"]] || "";
        const tipo = cols[colIndex["tipo"]] || "estandar";

        if (!nombre || !cedula) {
          errors.push(`Fila ${i + 1}: nombre y cedula son requeridos`);
          continue;
        }

        const validTipos = ["simplificada", "estandar", "reforzada"];
        const tipoNorm = validTipos.includes(tipo.toLowerCase()) ? tipo.toLowerCase() : "estandar";

        await prisma.dDCRecord.create({
          data: {
            nombre,
            cedula,
            nacionalidad,
            telefono,
            email: email || null,
            tipo: tipoNorm,
            estado: "borrador",
            userId: session.user.id,
            tenantId,
          },
        });
        imported++;
      } catch (e: any) {
        errors.push(`Fila ${i + 1}: ${e.message || "Error desconocido"}`);
      }
    }

    return Response.json({ imported, errors });
  } catch (e) {
    console.error("[DDC IMPORT] Error:", e);
    return Response.json({ error: "Error procesando archivo" }, { status: 500 });
  }
}
