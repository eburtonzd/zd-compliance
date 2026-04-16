// @ts-nocheck — the PagueloFacil SDK types are loose
import PagueloFacil from "@shoopiapp/paguelofacil";
import { prisma } from "./prisma";

interface PFConfig {
  cclw: string;
  token: string;
  sandbox: boolean;
}

export async function getPagueloFacilConfig(): Promise<PFConfig | null> {
  const method = await prisma.paymentMethod.findUnique({ where: { codigo: "paguelofacil" } });
  if (!method?.activo || !method.config) return null;
  try {
    const config = JSON.parse(method.config);
    return { cclw: config.cclw, token: config.token || config.cclg, sandbox: config.sandbox !== false };
  } catch {
    return null;
  }
}

function getClient(config: PFConfig) {
  return new PagueloFacil(config.cclw, config.token, config.sandbox ? "development" : "production");
}

// First payment + tokenize card
export async function chargeAndTokenize(config: PFConfig, params: {
  amount: number;
  email: string;
  phone: string;
  concept: string;
  description: string;
  cardNumber: string;
  expMonth: string;
  expYear: string;
  cvv: string;
  firstName: string;
  lastName: string;
}): Promise<{
  success: boolean;
  cardToken?: string;
  codOper?: string;
  displayNum?: string;
  cardType?: string;
  transactionId?: string;
  error?: string;
}> {
  const pf = getClient(config);
  try {
    const response = await pf.AuthCapture(
      { amount: params.amount, taxAmount: 0, email: params.email, phone: params.phone, concept: params.concept, description: params.description, lang: "ES" },
      { cardNumber: params.cardNumber, expMonth: params.expMonth, expYear: params.expYear, cvv: params.cvv, firstName: params.firstName, lastName: params.lastName }
    );

    if (response.success && response.data) {
      return {
        success: true,
        cardToken: response.data.cardToken,
        codOper: response.data.codOper,
        displayNum: response.data.displayNum,
        cardType: response.data.cardType,
        transactionId: String(response.data.idtx || response.data.codOper),
      };
    }
    return { success: false, error: response.message || response.headerStatus?.description || "Error en el pago" };
  } catch (e: any) {
    return { success: false, error: e.message || "Error de conexión con PagueloFacil" };
  }
}

// Recurrent charge using saved codOper
export async function chargeRecurrent(config: PFConfig, params: {
  codOper: string;
  amount: number;
  description: string;
}): Promise<{
  success: boolean;
  transactionId?: string;
  error?: string;
}> {
  const pf = getClient(config);
  try {
    const response = await pf.Recurrent({
      codOper: params.codOper,
      amount: params.amount,
      description: params.description,
      lang: "ES",
    });

    if (response.success && response.data) {
      return { success: true, transactionId: String(response.data.idtx || response.data.codOper) };
    }
    return { success: false, error: response.message || "Error en cobro recurrente" };
  } catch (e: any) {
    return { success: false, error: e.message || "Error de conexión" };
  }
}

// ---------- Backward-compatible exports (used by payments/route.ts and webhook) ----------

export interface PagueloFacilConfig {
  cclw: string;
  cclg?: string;
  sandbox: boolean;
}

export interface PaymentLinkParams {
  amount: number;
  description: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  successUrl: string;
  cancelUrl: string;
}

export async function createPaymentLink(
  config: PagueloFacilConfig,
  params: PaymentLinkParams
): Promise<{ url: string; transactionId: string }> {
  const baseUrl = config.sandbox
    ? "https://sandbox.paguelofacil.com"
    : "https://secure.paguelofacil.com";

  const url = new URL(`${baseUrl}/LinkDeamon.cfm`);
  url.searchParams.append("CCLW", config.cclw);
  url.searchParams.append("CMTN", params.amount.toFixed(2));
  url.searchParams.append("CDSC", params.description.substring(0, 100));
  url.searchParams.append("PARM_1", params.reference);
  url.searchParams.append("RETURN_URL", params.successUrl);
  url.searchParams.append("EMAIL", params.customerEmail);

  return {
    url: url.toString(),
    transactionId: params.reference,
  };
}

export function parseWebhook(body: Record<string, unknown>): {
  reference: string;
  transactionId: string;
  amount: number;
  status: "completado" | "fallido" | "pendiente";
  details: Record<string, unknown>;
} | null {
  const reference = (body.PARM_1 || body.parm_1) as string;
  const transactionId = (body.OPER || body.oper) as string;
  const amount = parseFloat(((body.TOTAL || body.total) as string) || "0");
  const codStatus = (body.STATUS || body.status) as string;

  if (!reference) return null;

  const status =
    codStatus === "1" || codStatus === "Aprobada"
      ? "completado"
      : codStatus === "0"
      ? "fallido"
      : "pendiente";

  return { reference, transactionId, amount, status, details: body };
}
