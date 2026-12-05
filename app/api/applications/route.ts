import { authFetch } from "../../../lib/auth-session";

// MAX Auth exposes the current user's OAuth clients at GET /api/v1/oauth/clients.
// The former admin/oauth-clients path does not exist and returned 404 before
// the fallback could run, causing the Applications page to show a load error.
export const dynamic = "force-dynamic";

export async function GET() {
  const response = await authFetch("");
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await authFetch("", {
      method: "POST",
      body: JSON.stringify(body),
    });
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  } catch {
    return Response.json({ message: "Invalid JSON body" }, { status: 400 });
  }
}
