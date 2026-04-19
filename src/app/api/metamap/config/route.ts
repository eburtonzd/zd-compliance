import { auth } from "@/lib/auth";
import { getMetaMapConfig } from "@/lib/metamap";
import { requireModuleEnabled } from "@/lib/platform-modules";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const blocked = await requireModuleEnabled("verificacion_id");
  if (blocked) return blocked;

  const config = getMetaMapConfig();

  return Response.json({
    clientId: config.clientId,
    flowId: config.flowId,
    isConfigured: config.isConfigured,
  });
}
