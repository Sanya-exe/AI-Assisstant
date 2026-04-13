import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { listConversations, createConversation } from "@/lib/services/conversationService";
import { ProductInstance } from "@/lib/models/ProductInstance";
import { connectDB } from "@/lib/db/mongoose";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const project = await getProjectBySlug(slug);
  if (!project) redirect("/login");

  await connectDB();

  // Get or create a conversation to redirect to
  const conversations = await listConversations(project._id.toString(), userId);

  if (conversations.length > 0) {
    redirect(`/${slug}/chat/${conversations[0]._id}`);
  }

  // Auto-create first conversation
  const instance = await ProductInstance.findOne({ projectId: project._id }).lean();
  if (instance) {
    const conv = await createConversation(
      project._id.toString(),
      instance._id.toString(),
      userId
    );
    redirect(`/${slug}/chat/${conv._id}`);
  }

  return (
    <div className="flex h-full items-center justify-center text-sm text-gray-400">
      No product instance found for this project.
    </div>
  );
}
