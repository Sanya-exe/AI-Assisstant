import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { canViewProject } from "@/lib/access";
import { listConversations, createConversation } from "@/lib/services/conversationService";
import { CreateConversationSchema } from "@/lib/schemas/conversation";
import { ProductInstance } from "@/lib/models/ProductInstance";
import { connectDB } from "@/lib/db/mongoose";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const project = await getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canViewProject(userId, project)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const conversations = await listConversations(project._id.toString(), userId);
  return NextResponse.json(conversations);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const project = await getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canViewProject(userId, project)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = CreateConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  // Find or verify product instance
  const instance = await ProductInstance.findOne({
    _id: parsed.data.productInstanceId,
    projectId: project._id,
  }).lean();

  if (!instance) {
    return NextResponse.json({ error: "Product instance not found" }, { status: 404 });
  }

  const conversation = await createConversation(
    project._id.toString(),
    parsed.data.productInstanceId,
    userId,
    parsed.data.title
  );

  return NextResponse.json(conversation, { status: 201 });
}
