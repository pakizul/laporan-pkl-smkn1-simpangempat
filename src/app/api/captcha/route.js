import { NextResponse } from "next/server";
import { signPayload } from "@/lib/auth";

export async function GET() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  const token = signPayload({
    answer: a + b,
    exp: Date.now() + 15 * 60 * 1000,
  });
  return NextResponse.json({
    question: `${a} + ${b} = ?`,
    token,
  });
}
