"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useConversations, useCreateConversation } from "@/hooks/useConversations";
import { useAuth, useLogout } from "@/hooks/useAuth";
import { useProject } from "@/hooks/useProject";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface Props {
  productInstanceId: string;
}

export function ChatSidebar({ productInstanceId }: Props) {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: conversations, isLoading } = useConversations(slug);
  const { data: auth } = useAuth();
  const { data: project } = useProject(slug);
  const createConv = useCreateConversation(slug);
  const logout = useLogout();

  const userId = auth?.user?._id;
  const isAdmin = userId && project
    ? project.members.some((m) => m.userId === userId && m.role === "admin")
    : false;

  async function handleNewChat() {
    const conv = await createConv.mutateAsync(productInstanceId);
    router.push(`/${slug}/chat/${conv._id}`);
  }

  return (
    <aside
      className="flex h-full w-64 flex-col border-r border-gray-200 bg-gray-50"
      data-testid="chat-sidebar"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <Link href={`/${slug}`} className="text-sm font-semibold text-gray-800 truncate">
          {slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
        </Link>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={handleNewChat}
          disabled={createConv.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          data-testid="new-chat-btn"
        >
          {createConv.isPending ? <LoadingSpinner size="sm" /> : "＋"}
          New Chat
        </button>
      </div>

      {/* Conversation List */}
      <nav className="flex-1 overflow-y-auto px-2 py-1" data-testid="conversation-list">
        {isLoading ? (
          <div className="flex justify-center py-6"><LoadingSpinner size="sm" /></div>
        ) : conversations?.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-gray-400">No conversations yet</p>
        ) : (
          conversations?.map((conv) => (
            <Link
              key={conv._id}
              href={`/${slug}/chat/${conv._id}`}
              className="flex items-start gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-200 transition-colors"
            >
              <span className="mt-0.5 text-gray-400">💬</span>
              <span className="line-clamp-2">{conv.title}</span>
            </Link>
          ))
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-200 p-3 space-y-1">
        {isAdmin && (
          <Link
            href={`/${slug}/admin`}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-gray-600 hover:bg-gray-200"
          >
            ⚙️ Admin Dashboard
          </Link>
        )}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-gray-500 truncate">{auth?.user?.name ?? "..."}</span>
          <button
            onClick={() => logout.mutate()}
            className="text-xs text-red-500 hover:underline"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
