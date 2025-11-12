import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const loggedIn = req.cookies.get("userPhone")?.value;

  // Let static assets pass (anything with a dot, e.g. /Logo.png, /bg.jpg, /robots.txt)
  const isAsset = pathname.includes(".");
  const isPublicRoute = pathname.startsWith("/login") || pathname.startsWith("/_next");
  if (isAsset || isPublicRoute) return NextResponse.next();

  if (!loggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (loggedIn && pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

// Exclude _next and assets with dots from middleware
export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
