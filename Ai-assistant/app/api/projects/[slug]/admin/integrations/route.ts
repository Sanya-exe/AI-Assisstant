import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { canAccessAdmin } from "@/lib/access";
import { ToggleIntegrationSchema } from "@/lib/schemas/dashboardConfig";
import { Project } from "@/lib/models/Project";
import { connectDB } from "@/lib/db/mongoose";

export async function PATCH(
  req: NextRequest,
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

  const body = await req.json();
  const parsed = ToggleIntegrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  const updateField = `integrations.${parsed.data.integration}.enabled`;
  await Project.findByIdAndUpdate(project._id, { $set: { [updateField]: parsed.data.enabled } });

  return NextResponse.json({ ok: true, integration: parsed.data.integration, enabled: parsed.data.enabled });
}
