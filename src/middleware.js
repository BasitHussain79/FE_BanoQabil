import { NextResponse } from "next/server";
import { AUTH_SECRET, SESSION_COOKIE_NAME } from "./lib/auth-constants";

async function hasValidSession(token) {
  if (!token) return false;

  const [data, signature, extra] = token.split(".");
  if (!data || !signature || extra) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(AUTH_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const base64Signature = signature
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(signature.length / 4) * 4, "=");
    const signatureBytes = Uint8Array.from(
      atob(base64Signature),
      (character) => character.charCodeAt(0)
    );

    return crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      new TextEncoder().encode(data)
    );
  } catch {
    return false;
  }
}

/**
 * Next.js Middleware (Edge Runtime)
 *
 * Runs BEFORE a request finishes rendering.
 * Responsibilities:
 * 1. Protect `/dashboard/*`: redirect guests to `/login?callbackUrl=...`
 * 2. Auth pages (`/login`, `/register`): redirect logged-in users straight to `/dashboard`
 */
export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const hasSession = await hasValidSession(token);

  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAuthRoute = pathname === "/login" || pathname === "/register";

  // 1. Block unauthenticated access to protected routes
  if (isDashboardRoute && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Keep already-signed-in users out of login/register pages
  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Configure which routes trigger this middleware (skip static assets & API routes)
export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
