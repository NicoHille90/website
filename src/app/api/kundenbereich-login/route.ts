import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CUSTOMER_COOKIE_NAME, isValidCustomerPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = String(formData.get("password") ?? "");

  if (!isValidCustomerPassword(password)) {
    return NextResponse.redirect(new URL("/kundenbereich/login?error=1", request.url));
  }

  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_COOKIE_NAME, "ok", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });

  return NextResponse.redirect(new URL("/kundenbereich", request.url));
}
