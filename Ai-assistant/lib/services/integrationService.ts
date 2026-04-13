import { IProject } from "@/lib/models/Project";

export interface IntegrationContext {
  shopify?: ShopifyContext;
  crm?: CrmContext;
}

export interface ShopifyContext {
  orders: Array<{
    id: string;
    product: string;
    amount: number;
    status: string;
    customer: string;
  }>;
  totalRevenue: number;
}

export interface CrmContext {
  leads: Array<{
    id: string;
    name: string;
    email: string;
    stage: string;
    value: number;
  }>;
  totalLeads: number;
}

/**
 * Returns mock integration data for enabled integrations.
 * In production this would call real APIs.
 */
export function getIntegrationContext(project: IProject): IntegrationContext {
  const ctx: IntegrationContext = {};

  if (project.integrations?.shopify?.enabled) {
    const data = project.integrations.shopify.mockData as Record<string, unknown>;
    ctx.shopify = (data?.orders
      ? (data as unknown as ShopifyContext)
      : {
          orders: [
            { id: "ORD-001", product: "AI Pro Plan", amount: 299, status: "fulfilled", customer: "John Doe" },
            { id: "ORD-002", product: "Starter Pack", amount: 49, status: "pending", customer: "Jane Smith" },
            { id: "ORD-003", product: "AI Pro Plan", amount: 299, status: "fulfilled", customer: "Bob Wilson" },
          ],
          totalRevenue: 647,
        }) as ShopifyContext;
  }

  if (project.integrations?.crm?.enabled) {
    const data = project.integrations.crm.mockData as Record<string, unknown>;
    ctx.crm = (data?.leads
      ? (data as unknown as CrmContext)
      : {
          leads: [
            { id: "LEAD-001", name: "Alice Brown", email: "alice@example.com", stage: "qualified", value: 5000 },
            { id: "LEAD-002", name: "Tom Green", email: "tom@example.com", stage: "proposal", value: 12000 },
            { id: "LEAD-003", name: "Sara White", email: "sara@example.com", stage: "closed-won", value: 8500 },
          ],
          totalLeads: 3,
        }) as CrmContext;
  }

  return ctx;
}

export function buildIntegrationPrompt(ctx: IntegrationContext): string {
  const parts: string[] = [];

  if (ctx.shopify) {
    parts.push(
      `\n--- Shopify Data ---\nRecent Orders:\n` +
        ctx.shopify.orders
          .map((o) => `  - ${o.id}: ${o.product} ($${o.amount}) — ${o.status} (${o.customer})`)
          .join("\n") +
        `\nTotal Revenue: $${ctx.shopify.totalRevenue}`
    );
  }

  if (ctx.crm) {
    parts.push(
      `\n--- CRM Data ---\nLeads:\n` +
        ctx.crm.leads
          .map((l) => `  - ${l.id}: ${l.name} (${l.email}) — Stage: ${l.stage}, Value: $${l.value}`)
          .join("\n") +
        `\nTotal Leads: ${ctx.crm.totalLeads}`
    );
  }

  return parts.join("\n");
}
