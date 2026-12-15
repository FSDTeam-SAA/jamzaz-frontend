/**
 * Route guard (Next 16 "proxy", formerly middleware).
 *
 * This site is for customers only: the admin panel is a separate app
 * (jamzaz-admin-dashboard) on its own domain and is not reachable from here.
 * - /dashboard/* needs a session: without the session cookie the visitor is
 *   sent to /login straight away. The API is the real enforcement.
 *
 * The cookie is set by the API. Locally that works because cookies are shared
 * across ports on localhost; in production the API must set
 * COOKIE_DOMAIN=.yourdomain.com so this site can see it.
 */

import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "tb_refresh";

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
