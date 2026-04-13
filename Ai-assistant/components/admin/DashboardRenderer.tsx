"use client";
import { DashboardConfig, DashboardStats, Widget } from "@/hooks/useDashboardConfig";
import { StatCard } from "./widgets/StatCard";
import { TableWidget } from "./widgets/TableWidget";
import { IntegrationToggle } from "./widgets/IntegrationToggle";

interface Props {
  config: DashboardConfig;
  stats: DashboardStats;
  slug: string;
}

const STAT_ICON_MAP: Record<string, string> = {
  totalConversations: "💬",
  totalMessages: "📨",
  activeIntegrations: "🔌",
};

function renderWidget(widget: Widget, stats: DashboardStats, slug: string) {
  switch (widget.type) {
    case "stat": {
      const value = stats[widget.dataKey as keyof DashboardStats] ?? "—";
      return (
        <StatCard
          key={widget.dataKey}
          label={widget.label}
          value={String(value)}
          icon={STAT_ICON_MAP[widget.dataKey]}
        />
      );
    }

    case "table": {
      const rows = (stats[widget.dataKey as keyof DashboardStats] as Array<Record<string, unknown>>) ?? [];
      return <TableWidget key={widget.dataKey} label={widget.label} rows={rows} />;
    }

    case "integration": {
      const integration = widget.dataKey as "shopify" | "crm";
      const enabled = stats[`${integration}Enabled` as keyof DashboardStats] as boolean;
      return (
        <IntegrationToggle
          key={widget.dataKey}
          slug={slug}
          label={widget.label}
          integration={integration}
          enabled={!!enabled}
        />
      );
    }

    default:
      return null;
  }
}

export function DashboardRenderer({ config, stats, slug }: Props) {
  const sortedSections = [...config.sections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{config.title}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Dashboard layout is driven by MongoDB — edit the{" "}
          <code className="rounded bg-gray-100 px-1 text-xs">dashboardconfigs</code> collection to change this page.
        </p>
      </div>

      {sortedSections.map((section) => (
        <section key={section.id} data-testid={`section-${section.id}`}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            {section.title}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.widgets.map((widget) => renderWidget(widget, stats, slug))}
          </div>
        </section>
      ))}

      {sortedSections.length === 0 && (
        <div className="rounded-xl bg-yellow-50 p-6 text-center text-sm text-yellow-700">
          No sections configured. Edit the DashboardConfig document in MongoDB to add sections.
        </div>
      )}
    </div>
  );
}
