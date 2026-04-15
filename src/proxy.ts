import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CUSTOMER_COOKIE_NAME } from "@/lib/auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/kundenbereich")) {
    return NextResponse.next();
  }

  if (pathname === "/kundenbereich/login") {
    return NextResponse.next();
  }

  const hasAccess = request.cookies.get(CUSTOMER_COOKIE_NAME)?.value === "ok";
  if (hasAccess) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/kundenbereich/login", request.url));
}

export const config = {
  matcher: ["/kundenbereich/:path*"],
};
