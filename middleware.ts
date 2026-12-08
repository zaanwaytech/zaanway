import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /dashboard and all /dashboard/* routes
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const isRegistered = req.cookies.get("fixvil_registered")?.value === "true";
    const hasSession =
      Boolean(req.cookies.get("next-auth.session-token")?.value) ||
      Boolean(req.cookies.get("next-auth.session-token.0")?.value) ||
      Boolean(req.cookies.get("__Secure-next-auth.session-token")?.value) ||
      Boolean(req.cookies.get("__Secure-next-auth.session-token.0")?.value);

    // If user has neither registration cookie nor NextAuth session, redirect to /login
    if (!isRegistered && !hasSession) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
  ],
};

