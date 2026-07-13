import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "ut_session";

function requiresAuth(pathname: string): boolean {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return true;
  if (pathname.startsWith("/courses")) return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/learn")) {
    const dest = request.nextUrl.clone();
    dest.pathname = pathname.includes("login") ? "/login" : "/dashboard";
    return NextResponse.redirect(dest, 308);
  }

  if (requiresAuth(pathname)) {
    const session = request.cookies.get(SESSION_COOKIE)?.value;
    if (!session) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.searchParams.set("next", pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/learn/:path*", "/dashboard/:path*", "/dashboard", "/courses/:path*"],
};
