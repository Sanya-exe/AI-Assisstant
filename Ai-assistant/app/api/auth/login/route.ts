import { NextRequest, NextResponse } from "next/server";
import { LoginSchema } from "@/lib/schemas/auth";
import { getUserByEmail } from "@/lib/services/userService";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const user = await getUserByEmail(parsed.data.email);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const cookieOpts = setSessionCookie(user._id.toString());
    const res = NextResponse.json({ user: { _id: user._id, name: user.name, email: user.email } });
    res.cookies.set(cookieOpts);
    return res;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
