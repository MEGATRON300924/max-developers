import { NextResponse } from "next/server";
import { authFetchPath } from "../../../../../../lib/auth-session";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ applicationId: string }> }) {
  const { applicationId } = await params;
  if (!applicationId || applicationId.length > 128) return NextResponse.json({ message: "Invalid application ID" }, { status: 400 });
  const response = await authFetchPath("partner-integrations", `/applications/${encodeURIComponent(applicationId)}/credentials/rotate`, { method: "POST" });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  return response;
}
