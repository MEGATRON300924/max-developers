import { authFetchPath } from "../../../lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const response = await authFetchPath("businesses");
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}
