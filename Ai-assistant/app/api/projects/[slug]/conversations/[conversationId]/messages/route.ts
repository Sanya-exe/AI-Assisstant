import { NextRequest, NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { canViewProject } from "@/lib/access";
import { getConversation } from "@/lib/services/conversationService";
import { getMessages, sendMessage } from "@/lib/services/messageService";
import { SendMessageSchema } from "@/lib/schemas/message";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; conversationId: string }> }
) {
  const { slug, conversationId } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const project = await getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canViewProject(userId, project)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const conversation = await getConversation(conversationId, project._id.toString());
  if (!conversation) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });

  const messages = await getMessages(conversationId);
  return NextResponse.json(messages);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; conversationId: string }> }
) {
  const { slug, conversationId } = await params;
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const project = await getProjectBySlug(slug);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
  if (!canViewProject(userId, project)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const conversation = await getConversation(conversationId, project._id.toString());
  if (!conversation) return NextResponse.json({ error: "Conversation not found" }, { status: 404 });

  const body = await req.json();
  const parsed = SendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const result = await sendMessage(
    conversationId,
    project._id.toString(),
    userId,
    parsed.data.content
  );

  return NextResponse.json(result, { status: 201 });
}
