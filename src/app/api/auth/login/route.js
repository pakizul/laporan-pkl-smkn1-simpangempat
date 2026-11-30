import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, signPayload } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(request) {
  const ip = request.headers.get("x-forwarded-for") || "unknown";
  const rl = checkRateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Terlalu banyak percobaan login. Tunggu 10 menit." }, { status: 429 });
  }

  const { password } = await request.json();
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: "ADMIN_PASSWORD belum diatur di server." }, { status: 500 });
  }

  if (password !== expected) {
    return NextResponse.json({ error: "Password admin tidak sesuai." }, { status: 401 });
  }

  const token = signPayload({
    role: "admin",
    exp: Date.now() + 12 * 60 * 60 * 1000,
  });

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 12 * 60 * 60,
  });
  return res;
}
