import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { planId, empresa, admin } = body;

    if (!planId || !empresa || !admin) {
      return Response.json({ error: "Datos incompletos" }, { status: 400 });
    }

    // Look up the plan by id
    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) {
      return Response.json({ error: "Plan no encontrado" }, { status: 400 });
    }

    // Get platform settings
    let settings = await prisma.platformSettings.findUnique({ where: { id: "global" } });
    if (!settings) {
      settings = await prisma.platformSettings.create({ data: { id: "global" } });
    }

    // Check RUC is unique
    const existingTenant = await prisma.tenant.findUnique({ where: { ruc: empresa.ruc } });
    if (existingTenant) {
      return Response.json({ error: "Ya existe una empresa registrada con este RUC" }, { status: 409 });
    }

    // Check email is unique
    const existingUser = await prisma.user.findUnique({ where: { email: admin.email } });
    if (existingUser) {
      return Response.json({ error: "Ya existe un usuario con este correo electrónico" }, { status: 409 });
    }

    // Create tenant with planId
    const tenant = await prisma.tenant.create({
      data: {
        name: empresa.name,
        ruc: empresa.ruc,
        tipo: empresa.tipo,
        email: empresa.email,
        telefono: empresa.telefono,
        direccion: empresa.direccion || null,
        representanteLegal: empresa.representanteLegal || null,
        representanteCedula: empresa.representanteCedula || null,
        representanteCargo: empresa.representanteCargo || null,
        fechaConstitucion: empresa.fechaConstitucion || null,
        registroPublico: empresa.registroPublico || null,
        actividadEconomica: empresa.actividadEconomica || null,
        personaEnlaceNombre: empresa.personaEnlaceNombre || null,
        personaEnlaceCedula: empresa.personaEnlaceCedula || null,
        personaEnlaceCargo: empresa.personaEnlaceCargo || null,
        personaEnlaceEmail: empresa.personaEnlaceEmail || null,
        personaEnlaceTelefono: empresa.personaEnlaceTelefono || null,
        activo: !settings.registroRequiereAprobacion,
        planId: plan.id,
      },
    });

    // Hash password and create admin user
    const hashedPassword = await bcrypt.hash(admin.password, 10);
    await prisma.user.create({
      data: {
        name: admin.nombre,
        email: admin.email,
        password: hashedPassword,
        role: "admin",
        tenantId: tenant.id,
        mustChangePassword: false,
        emailVerified: new Date(),
      },
    });

    return Response.json({
      success: true,
      requiresApproval: settings.registroRequiereAprobacion,
      tenantId: tenant.id,
    });
  } catch (error: any) {
    console.error("Error en onboarding:", error);
    return Response.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}
