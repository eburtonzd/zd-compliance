// MetaMap API client for identity verification

const METAMAP_API_BASE = "https://api.getmati.com";
const METAMAP_API_PROD = "https://api.prod.metamap.com";

interface MetaMapTokenResponse {
  access_token: string;
  expiresIn: number;
  payload: Record<string, unknown>;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

export async function getMetaMapToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60000) {
    return cachedToken.token;
  }

  const clientId = process.env.METAMAP_CLIENT_ID;
  const clientSecret = process.env.METAMAP_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("MetaMap credentials not configured");
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(`${METAMAP_API_BASE}/oauth`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error(`MetaMap auth failed: ${response.status}`);
  }

  const data: MetaMapTokenResponse = await response.json();

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expiresIn * 1000,
  };

  return data.access_token;
}

export async function getVerificationStatus(identityId: string): Promise<{
  status: string;
  identity: Record<string, unknown>;
  steps: Record<string, unknown>[];
}> {
  const token = await getMetaMapToken();

  // Try both API hosts
  for (const base of [METAMAP_API_BASE, METAMAP_API_PROD]) {
    try {
      const response = await fetch(`${base}/v2/identities/${identityId}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          status: data.status || "pending",
          identity: data,
          steps: data.steps || [],
        };
      }
    } catch {
      continue;
    }
  }

  throw new Error(`MetaMap identity fetch failed for ${identityId}`);
}

// Fetch a specific verification by its resource URL or ID
export async function fetchVerificationByUrl(url: string): Promise<Record<string, unknown> | null> {
  const token = await getMetaMapToken();

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) return null;
  return response.json();
}

// List recent verifications and find the one matching our user
export async function findRecentVerification(userId: string): Promise<{
  identityId: string;
  status: string;
  data: Record<string, unknown>;
} | null> {
  const token = await getMetaMapToken();
  const flowId = process.env.METAMAP_FLOW_ID;

  // Try multiple API approaches to find the verification
  const urls = [
    `${METAMAP_API_PROD}/v2/verifications?flowId=${flowId}&limit=10`,
    `${METAMAP_API_BASE}/v2/verifications?flowId=${flowId}&limit=10`,
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) continue;

      const body = await response.json();
      // MetaMap may return { data: [...] } or [...] or { documents: [...] }
      const items: Record<string, unknown>[] = Array.isArray(body)
        ? body
        : body.data || body.documents || body.results || [];

      if (items.length === 0) continue;

      // Find verification matching this userId in metadata
      for (const item of items) {
        const metadata = item.metadata as Record<string, string> | undefined;
        const status = (item.identity as Record<string, string>)?.status || (item as Record<string, string>).status;
        const identityId =
          (item.identity as Record<string, string>)?.id ||
          (item as Record<string, string>).identityId ||
          (item as Record<string, string>)._id;

        if (!identityId || !status) continue;
        if (status === "pending" || status === "running") continue;

        // Match by metadata userId
        if (metadata?.userId === userId) {
          // We found it! Now fetch the full identity data
          try {
            const fullData = await getVerificationStatus(identityId);
            return { identityId, status: fullData.status, data: fullData.identity };
          } catch {
            return { identityId, status, data: item };
          }
        }
      }

      // If no metadata match, take the most recent completed one
      // (for cases where metadata wasn't preserved in the listing)
      for (const item of items) {
        const status = (item.identity as Record<string, string>)?.status || (item as Record<string, string>).status;
        const identityId =
          (item.identity as Record<string, string>)?.id ||
          (item as Record<string, string>).identityId ||
          (item as Record<string, string>)._id;

        if (!identityId || !status) continue;
        if (status === "pending" || status === "running") continue;

        try {
          const fullData = await getVerificationStatus(identityId);
          return { identityId, status: fullData.status, data: fullData.identity };
        } catch {
          return { identityId, status, data: item };
        }
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function getMetaMapBusinessConfig() {
  return {
    clientId: process.env.METAMAP_CLIENT_ID || "",
    flowId: process.env.METAMAP_BUSINESS_FLOW_ID || "",
    isConfigured: !!(
      process.env.METAMAP_CLIENT_ID &&
      process.env.METAMAP_CLIENT_SECRET &&
      process.env.METAMAP_BUSINESS_FLOW_ID
    ),
  };
}

export function getMetaMapConfig() {
  return {
    clientId: process.env.METAMAP_CLIENT_ID || "",
    flowId: process.env.METAMAP_FLOW_ID || "",
    isConfigured: !!(
      process.env.METAMAP_CLIENT_ID &&
      process.env.METAMAP_CLIENT_SECRET &&
      process.env.METAMAP_FLOW_ID
    ),
  };
}
