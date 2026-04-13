"use client";
import { useParams } from "next/navigation";
import { useDashboardConfig } from "@/hooks/useDashboardConfig";
import { DashboardRenderer } from "@/components/admin/DashboardRenderer";
import { LoadingPage } from "@/components/ui/LoadingSpinner";
import { ErrorState } from "@/components/ui/ErrorState";

export default function AdminPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, isError, error, refetch } = useDashboardConfig(slug);

  if (isLoading) return <LoadingPage />;
  if (isError) {
    const msg = error instanceof Error ? error.message : "Access denied";
    return <ErrorState message={msg} onRetry={refetch} />;
  }
  if (!data) return null;

  return (
    <div className="h-full overflow-y-auto bg-gray-50 p-8">
      <DashboardRenderer config={data.config} stats={data.stats} slug={slug} />
    </div>
  );
}
