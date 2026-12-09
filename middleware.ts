import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decodeSession, homeFor } from "@/lib/auth";

const CUSTOMER_ROUTES = [
  "/dashboard",
  "/timeline",
  "/payments",
  "/documents",
  "/pending",
  "/messages",
  "/floorplans",
  "/referral",
  "/account",
  "/set-password",
];

/**
 * Route guards, matching the original portal:
 *   - signed out, protected route → /login?callbackUrl=<path>
 *   - "/"                         → the role's home
 *   - staff on a customer route   → /admin
 *   - customer on /admin          → /dashboard
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = decodeSession(request.cookies.get(SESSION_COOKIE)?.value);

  const isCustomerRoute = CUSTOMER_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!session) {
    if (isCustomerRoute || isAdminRoute || pathname === "/") {
      const url = new URL("/login", request.url);
      if (pathname !== "/") url.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const home = homeFor(session.role);

  if (pathname === "/") {
    return NextResponse.redirect(new URL(home, request.url));
  }
  if (isCustomerRoute && session.role !== "CUSTOMER") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  if (isAdminRoute && session.role === "CUSTOMER") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg)).*)"],
};
