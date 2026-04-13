import { cookies } from "next/headers";

const SESSION_COOKIE = "debales_session";

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const val = cookieStore.get(SESSION_COOKIE)?.value;
  return val ?? null;
}

export function setSessionCookie(userId: string): { name: string; value: string; httpOnly: boolean; path: string; maxAge: number } {
  return {
    name: SESSION_COOKIE,
    value: userId,
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}

export function clearSessionCookie(): { name: string; value: string; httpOnly: boolean; path: string; maxAge: number } {
  return {
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    path: "/",
    maxAge: 0,
  };
}
