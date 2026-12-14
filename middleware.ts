import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /dashboard and all /dashboard/* routes
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const hasSession =
      Boolean(req.cookies.get("next-auth.session-token")?.value) ||
      Boolean(req.cookies.get("next-auth.session-token.0")?.value) ||
      Boolean(req.cookies.get("__Secure-next-auth.session-token")?.value) ||
      Boolean(req.cookies.get("__Secure-next-auth.session-token.0")?.value);

    // Require an active NextAuth session cookie; never trust client-set registration cookies alone
    if (!hasSession) {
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

