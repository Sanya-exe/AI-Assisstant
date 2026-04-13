"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Message {
  _id: string;
  conversationId: string;
  projectId: string;
  role: "user" | "assistant";
  content: string;
  steps: string[];
  createdAt: string;
}

async function fetchMessages(slug: string, conversationId: string): Promise<Message[]> {
  const res = await fetch(`/api/projects/${slug}/conversations/${conversationId}/messages`);
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}

async function sendMessage(
  slug: string,
  conversationId: string,
  content: string
): Promise<{ userMessage: Message; assistantMessage: Message }> {
  const res = await fetch(`/api/projects/${slug}/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("Failed to send message");
  return res.json();
}

export function useMessages(slug: string, conversationId: string) {
  return useQuery({
    queryKey: ["messages", slug, conversationId],
    queryFn: () => fetchMessages(slug, conversationId),
    enabled: !!slug && !!conversationId,
  });
}

export function useSendMessage(slug: string, conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => sendMessage(slug, conversationId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", slug, conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations", slug] });
    },
  });
}
