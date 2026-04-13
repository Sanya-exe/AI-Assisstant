import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { getUserById } from "@/lib/services/userService";
import { getProjectsForUser } from "@/lib/services/projectService";

export async function GET() {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  const user = await getUserById(userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const projects = await getProjectsForUser(userId);

  return NextResponse.json({
    user: { _id: user._id, name: user.name, email: user.email },
    projects: projects.map((p) => ({ _id: p._id, name: p.name, slug: p.slug })),
  });
}
