import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/session";

export async function POST() {
  const cookieOpts = clearSessionCookie();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(cookieOpts);
  return res;
}
