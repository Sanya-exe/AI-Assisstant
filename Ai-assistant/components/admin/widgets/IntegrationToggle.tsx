"use client";
import { useToggleIntegration } from "@/hooks/useDashboardConfig";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface Props {
  slug: string;
  label: string;
  integration: "shopify" | "crm";
  enabled: boolean;
}

export function IntegrationToggle({ slug, label, integration, enabled }: Props) {
  const toggle = useToggleIntegration(slug);

  return (
    <div className="flex items-center justify-between rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100" data-testid="integration-toggle">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400">{enabled ? "Active" : "Disabled"}</p>
      </div>
      <button
        onClick={() => toggle.mutate({ integration, enabled: !enabled })}
        disabled={toggle.isPending}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
          enabled ? "bg-blue-600" : "bg-gray-300"
        }`}
        aria-label={`Toggle ${label}`}
      >
        {toggle.isPending ? (
          <span className="absolute inset-0 flex items-center justify-center">
            <LoadingSpinner size="sm" />
          </span>
        ) : (
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        )}
      </button>
    </div>
  );
}
