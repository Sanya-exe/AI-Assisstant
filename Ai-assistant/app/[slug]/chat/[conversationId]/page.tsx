import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { getConversation } from "@/lib/services/conversationService";
import { canViewProject } from "@/lib/access";
import { ChatWindow } from "@/components/chat/ChatWindow";

interface Props {
  params: Promise<{ slug: string; conversationId: string }>;
}

export default async function ChatPage({ params }: Props) {
  const { slug, conversationId } = await params;

  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const project = await getProjectBySlug(slug);
  if (!project) redirect("/login");
  if (!canViewProject(userId, project)) redirect("/login");

  const conversation = await getConversation(conversationId, project._id.toString());
  if (!conversation) redirect(`/${slug}`);

  return <ChatWindow slug={slug} conversationId={conversationId} />;
}
