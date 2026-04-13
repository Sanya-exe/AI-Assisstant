import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { canAccessAdmin } from "@/lib/access";
import { getDashboardConfig, getDashboardStats } from "@/lib/services/dashboardService";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const project = await getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  if (!canAccessAdmin(userId, project)) {
    return NextResponse.json({ error: "Forbidden: admin only" }, { status: 403 });
  }

  const [config, stats] = await Promise.all([
    getDashboardConfig(project._id.toString()),
    getDashboardStats(project._id.toString()),
  ]);

  if (!config) {
    return NextResponse.json({ error: "Dashboard config not found" }, { status: 404 });
  }

  return NextResponse.json({ config, stats });
}
