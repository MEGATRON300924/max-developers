import { NextResponse } from "next/server";
import { authFetch } from "./auth-session";

type OAuthClientReference = { id?: string; clientId?: string };
type OAuthClientPayload = {
  clients?: OAuthClientReference[];
  data?: { clients?: OAuthClientReference[] };
};

/**
 * Developers routes use the database row ID in their URLs, while MAX Auth's
 * client-specific OAuth endpoints are keyed by the public OAuth clientId.
 * Resolve that mapping from the authenticated account's own client list.
 */
export async function resolveOAuthClientId(developerId: string): Promise<string | Response> {
  const response = await authFetch("");
  if (!response.ok) return response;

  const payload = await response.json() as OAuthClientPayload;
  const clients = Array.isArray(payload.clients)
    ? payload.clients
    : Array.isArray(payload.data?.clients)
      ? payload.data.clients
      : [];

  const client = clients.find((item) => item.id === developerId || item.clientId === developerId);
  if (!client) {
    return NextResponse.json({ message: "Application not found." }, { status: 404 });
  }
  if (!client.clientId) {
    return NextResponse.json({ message: "MAX Auth did not return the OAuth client identifier." }, { status: 502 });
  }
  return client.clientId;
}
