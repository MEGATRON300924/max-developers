import { NextResponse } from "next/server";
import { authFetchPath } from "../../../lib/auth-session";

export const dynamic = "force-dynamic";

export async function GET() {
  const response = await authFetchPath("partner-integrations", "/applications");
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await authFetchPath("partner-integrations", "/applications", {
      method: "POST",
      body: JSON.stringify(body)
    });
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
}
