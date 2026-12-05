/**
 * Route guard (Next 16 "proxy", formerly middleware).
 *
 * - /admin/* moved to the separate admin app (jamzaz-admin-dashboard): old
 *   links are forwarded there when NEXT_PUBLIC_ADMIN_URL is set.
 * - /dashboard/* needs a session: without the session cookie the visitor is
 *   sent to /login straight away. The API is the real enforcement.
 *
 * The cookie is set by the API. Locally that works because cookies are shared
 * across ports on localhost; in production the API must set
 * COOKIE_DOMAIN=.yourdomain.com so this site can see it.
 */

import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "tb_refresh";
const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL;

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (ADMIN_URL && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
    const adminPath = pathname.slice("/admin".length) || "/";
    return NextResponse.redirect(new URL(`${adminPath}${search}`, ADMIN_URL));
  }

  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
