"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Conversation {
  _id: string;
  projectId: string;
  productInstanceId: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

async function fetchConversations(slug: string): Promise<Conversation[]> {
  const res = await fetch(`/api/projects/${slug}/conversations`);
  if (!res.ok) throw new Error("Failed to fetch conversations");
  return res.json();
}

async function createConversation(slug: string, productInstanceId: string): Promise<Conversation> {
  const res = await fetch(`/api/projects/${slug}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productInstanceId }),
  });
  if (!res.ok) throw new Error("Failed to create conversation");
  return res.json();
}

export function useConversations(slug: string) {
  return useQuery({
    queryKey: ["conversations", slug],
    queryFn: () => fetchConversations(slug),
    enabled: !!slug,
  });
}

export function useCreateConversation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productInstanceId: string) => createConversation(slug, productInstanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations", slug] });
    },
  });
}
