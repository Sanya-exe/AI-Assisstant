"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Widget {
  type: "stat" | "table" | "integration";
  label: string;
  dataKey: string;
  extra?: Record<string, unknown>;
}

export interface Section {
  id: string;
  title: string;
  order: number;
  widgets: Widget[];
}

export interface DashboardConfig {
  _id: string;
  projectId: string;
  title: string;
  sections: Section[];
}

export interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  activeIntegrations: number;
  shopifyEnabled: boolean;
  crmEnabled: boolean;
  shopifyOrders: Array<Record<string, unknown>>;
  crmLeads: Array<Record<string, unknown>>;
}

async function fetchDashboard(slug: string): Promise<{ config: DashboardConfig; stats: DashboardStats }> {
  const res = await fetch(`/api/projects/${slug}/admin/dashboard`);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to fetch dashboard");
  }
  return res.json();
}

async function toggleIntegration(slug: string, integration: string, enabled: boolean) {
  const res = await fetch(`/api/projects/${slug}/admin/integrations`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ integration, enabled }),
  });
  if (!res.ok) throw new Error("Failed to toggle integration");
  return res.json();
}

export function useDashboardConfig(slug: string) {
  return useQuery({
    queryKey: ["dashboard", slug],
    queryFn: () => fetchDashboard(slug),
    enabled: !!slug,
  });
}

export function useToggleIntegration(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ integration, enabled }: { integration: string; enabled: boolean }) =>
      toggleIntegration(slug, integration, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", slug] });
      queryClient.invalidateQueries({ queryKey: ["project", slug] });
    },
  });
}
