import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SECTOR_RISK_MATRICES } from "../src/lib/risk-matrices";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  // 1. Create default plans
  const planBasico = await prisma.plan.upsert({
    where: { nombre: "Basico" },
    update: {},
    create: {
      nombre: "Basico",
      precio: 49,
      limiteUsuarios: 5,
      limiteVerificaciones: 100,
      modulosActivos: JSON.stringify(["dashboard", "dd_personas", "dd_empresas", "reportes_uaf", "documentos"]),
      features: JSON.stringify(["5 usuarios", "100 verificaciones/mes", "DD personas y empresas", "Reportes UAF"]),
      orden: 1,
    },
  });

  await prisma.plan.upsert({
    where: { nombre: "Profesional" },
    update: {},
    create: {
      nombre: "Profesional",
      precio: 149,
      limiteUsuarios: 20,
      limiteVerificaciones: 500,
      modulosActivos: JSON.stringify(["dashboard", "dd_personas", "dd_empresas", "verificacion_id", "verificacion_empresa", "kyc_investigacion", "matriz_riesgo", "reportes_uaf", "documentos"]),
      features: JSON.stringify(["20 usuarios", "500 verificaciones/mes", "DD personas y empresas", "Verificaciones MetaMap", "KYC Investigación", "Matriz de Riesgo", "Reportes UAF", "Roles personalizados"]),
      recomendado: true,
      orden: 2,
    },
  });

  await prisma.plan.upsert({
    where: { nombre: "Enterprise" },
    update: {},
    create: {
      nombre: "Enterprise",
      precio: 399,
      limiteUsuarios: 9999,
      limiteVerificaciones: 99999,
      modulosActivos: JSON.stringify(["dashboard", "dd_personas", "dd_empresas", "verificacion_id", "verificacion_empresa", "kyc_investigacion", "matriz_riesgo", "reportes_uaf", "documentos"]),
      features: JSON.stringify(["Usuarios ilimitados", "Verificaciones ilimitadas", "Todo incluido", "Soporte prioritario 24/7"]),
      orden: 3,
    },
  });

  // 2. Create ZD Legal Services tenant (super admin's tenant, no plan)
  const tenant = await prisma.tenant.upsert({
    where: { ruc: "155123456-2-2024" },
    update: {},
    create: {
      name: "ZD Legal Services Panamá",
      ruc: "155123456-2-2024",
      tipo: "plataforma",
      direccion: "Calle 50, Ciudad de Panamá",
      telefono: "+507-300-0000",
      email: "info@zdlegal.com",
      activo: true,
      planId: null, // No plan — es el tenant principal
    },
  });

  // 3. Create Super Admin (linked to the ZD tenant)
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@zdlegal.com" },
    update: {},
    create: {
      email: "superadmin@zdlegal.com",
      name: "Super Admin ZD",
      password: hashedPassword,
      role: "super_admin",
      tenantId: tenant.id,
      mustChangePassword: false,
      emailVerified: new Date(),
    },
  });

  // 4. Platform settings
  await prisma.platformSettings.upsert({
    where: { id: "global" },
    update: {},
    create: { id: "global", registroRequiereAprobacion: false, registroModoCompleto: false },
  });

  // Seed sector risk matrices
  for (const [key, matrix] of Object.entries(SECTOR_RISK_MATRICES)) {
    await prisma.sectorRiskMatrix.upsert({
      where: { sector: key },
      update: { factores: JSON.stringify(matrix.factores), sectorLabel: matrix.sectorLabel, descripcion: matrix.descripcion },
      create: { sector: key, sectorLabel: matrix.sectorLabel, descripcion: matrix.descripcion, factores: JSON.stringify(matrix.factores) },
    });
  }
  console.log("Matrices de riesgo sectoriales creadas:", Object.keys(SECTOR_RISK_MATRICES).length);

  // Seed default payment methods (all disabled by default - super admin must configure)
  const methods = [
    { codigo: "paguelofacil", nombre: "PagueloFacil", descripcion: "Pasarela de pago panameña. Acepta tarjetas Visa, Mastercard, Clave y PagoCash.", orden: 1 },
    { codigo: "yappy", nombre: "Yappy Empresas", descripcion: "Transferencia directa entre bancos panameños mediante Yappy.", orden: 2 },
    { codigo: "paypal", nombre: "PayPal", descripcion: "Pagos internacionales con PayPal.", orden: 3 },
    { codigo: "manual", nombre: "Transferencia Manual", descripcion: "Coordinación manual de pago via transferencia bancaria.", orden: 4 },
  ];
  for (const m of methods) {
    await prisma.paymentMethod.upsert({
      where: { codigo: m.codigo },
      update: {},
      create: { ...m, activo: false },
    });
  }
  console.log("Métodos de pago default creados:", methods.length);

  console.log("--- Seed completado ---");
  console.log("Tenant principal: ZD Legal Services Panamá (sin plan)");
  console.log("Super Admin:", superAdmin.email, "(password: admin123)");
  console.log("Planes creados: Basico ($49), Profesional ($149), Enterprise ($399)");
  console.log("\nLogin → superadmin@zdlegal.com → /admin");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
