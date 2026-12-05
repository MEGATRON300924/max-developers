import { authFetchPath } from "../../../../../lib/auth-session";
import { resolveOAuthClientId } from "../../../../../lib/oauth-client-id";

export async function POST(_request: Request, { params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  const resolved = await resolveOAuthClientId(clientId);
  if (typeof resolved !== "string") return resolved;
  return authFetchPath("oauth/clients", `/${encodeURIComponent(resolved)}/verify-manifest`, { method: "POST" });
}
