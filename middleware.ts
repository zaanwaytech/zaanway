import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /dashboard and all /dashboard/* routes
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    // Require a cryptographically valid NextAuth JWT; never trust client-set cookies alone
    if (!token) {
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

