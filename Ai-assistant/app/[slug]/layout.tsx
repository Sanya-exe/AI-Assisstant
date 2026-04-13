import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/session";
import { getProjectBySlug } from "@/lib/services/projectService";
import { canViewProject } from "@/lib/access";
import { ProductInstance } from "@/lib/models/ProductInstance";
import { connectDB } from "@/lib/db/mongoose";
import { ChatSidebar } from "@/components/chat/ChatSidebar";

interface Props {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function ProjectLayout({ children, params }: Props) {
  const { slug } = await params;

  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const project = await getProjectBySlug(slug);
  if (!project) redirect("/login");

  if (!canViewProject(userId, project)) redirect("/login");

  await connectDB();
  const instance = await ProductInstance.findOne({ projectId: project._id }).lean();
  const productInstanceId = instance?._id?.toString() ?? "";

  return (
    <div className="flex h-screen overflow-hidden">
      <ChatSidebar productInstanceId={productInstanceId} />
      <main className="flex flex-1 flex-col overflow-hidden" data-testid="main-content">
        {children}
      </main>
    </div>
  );
}
