"use client";
import { useEffect, useRef, useState } from "react";
import { useMessages, useSendMessage } from "@/hooks/useMessages";
import { useAuth } from "@/hooks/useAuth";
import { MessageBubble } from "./MessageBubble";
import { LoadingSpinner, LoadingPage } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";

interface Props {
  slug: string;
  conversationId: string;
}

export function ChatWindow({ slug, conversationId }: Props) {
  const { data: messages, isLoading, isError, refetch } = useMessages(slug, conversationId);
  const { data: auth } = useAuth();
  const send = useSendMessage(slug, conversationId);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || send.isPending) return;
    setInput("");
    await send.mutateAsync(text);
  }

  if (isLoading) return <LoadingPage />;
  if (isError) return <ErrorState message="Failed to load messages" onRetry={refetch} />;

  return (
    <div className="flex h-full flex-col" data-testid="chat-window">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 bg-gray-50">
        {messages?.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="text-5xl mb-4">🤖</div>
            <h2 className="text-lg font-semibold text-gray-700">AI Sales Assistant</h2>
            <p className="mt-1 text-sm text-gray-400">Ask me anything about your sales data</p>
          </div>
        ) : (
          messages?.map((msg) => (
            <MessageBubble
              key={msg._id}
              message={msg}
              userName={auth?.user?.name}
            />
          ))
        )}

        {/* Sending indicator */}
        {send.isPending && (
          <div className="flex items-center gap-2 text-xs text-gray-400 pl-11">
            <LoadingSpinner size="sm" />
            <span>AI is thinking…</span>
          </div>
        )}

        {send.isError && (
          <div className="text-xs text-red-500 pl-11">Failed to send. Please try again.</div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="border-t border-gray-200 bg-white px-4 py-3 flex gap-2"
        data-testid="chat-input-form"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your AI Sales Assistant…"
          disabled={send.isPending}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-bold text-gray-900 placeholder:font-normal placeholder:text-gray-400 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 disabled:opacity-60"
          data-testid="chat-input"
        />
        <button
          type="submit"
          disabled={!input.trim() || send.isPending}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          data-testid="send-btn"
        >
          {send.isPending ? <LoadingSpinner size="sm" /> : "Send"}
        </button>
      </form>
    </div>
  );
}
