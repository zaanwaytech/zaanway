import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect /dashboard and all /dashboard/* routes
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const isRegistered = req.cookies.get("fixvil_registered")?.value === "true";

    // If user is not registered, redirect them to /onboarding
    if (!isRegistered) {
      const onboardingUrl = req.nextUrl.clone();
      onboardingUrl.pathname = "/onboarding";
      return NextResponse.redirect(onboardingUrl);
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

