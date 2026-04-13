"use client";
import { useQuery } from "@tanstack/react-query";

interface Project {
  _id: string;
  name: string;
  slug: string;
  integrations: {
    shopify: { enabled: boolean };
    crm: { enabled: boolean };
  };
  members: Array<{ userId: string; role: string }>;
}

async function fetchProject(slug: string): Promise<Project> {
  const res = await fetch(`/api/projects/${slug}`);
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to fetch project");
  }
  return res.json();
}

export function useProject(slug: string) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: () => fetchProject(slug),
    enabled: !!slug,
  });
}
