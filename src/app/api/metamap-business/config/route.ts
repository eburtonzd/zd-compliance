import { auth } from "@/lib/auth";
import { getMetaMapBusinessConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const blocked = await requireModuleEnabled("verificacion_empresa");
  if (blocked) return blocked;

  const config = getMetaMapBusinessConfig();

  return Response.json({
    clientId: config.clientId,
    flowId: config.flowId,
    isConfigured: config.isConfigured,
  });
}
