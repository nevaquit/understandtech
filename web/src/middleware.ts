import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/learn")) {
    const dest = request.nextUrl.clone();
    if (pathname.includes("login")) {
      dest.pathname = "/login";
    } else {
      dest.pathname = "/dashboard";
    }
    return NextResponse.redirect(dest, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/learn/:path*"],
};
