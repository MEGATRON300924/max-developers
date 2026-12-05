import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicPaths = [
  "/",
  "/sign-in",
  "/health",
  "/docs",
  "/documentation",
  "/privacy-policy",
  "/terms-of-service",
];

function isPublicPath(pathname: string) {
  return publicPaths.some((path) =>
    pathname === path || (path !== "/" && pathname.startsWith(`${path}/`)),
  );
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth/") ||
    isPublicPath(pathname)
  ) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("max_access_token")?.value;
  const refreshToken = request.cookies.get("max_refresh_token")?.value;
  const next = `${pathname}${search}`;

  // A MAX Account may already be signed in on MAX Auth/Webchat without having
  // visited Developers before. Start OAuth so MAX Auth can silently reuse its
  // own first-party session instead of forcing a second local login.
  if (!accessToken && !refreshToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/start";
    url.search = "";
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  // A refresh cookie without an access cookie means this browser has a valid
  // MAX Developers refresh session but needs a fresh short-lived access token.
  if (!accessToken && refreshToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/refresh";
    url.search = "";
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  const expiresAt = Number(request.cookies.get("max_access_expires_at")?.value || 0);
  if (accessToken && expiresAt && expiresAt <= Date.now()) {
    if (refreshToken) {
      const url = request.nextUrl.clone();
      url.pathname = "/auth/refresh";
      url.search = "";
      url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }

    const url = request.nextUrl.clone();
    url.pathname = "/auth/start";
    url.search = "";
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
