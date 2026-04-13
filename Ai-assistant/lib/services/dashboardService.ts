import { connectDB } from "@/lib/db/mongoose";
import { DashboardConfig, IDashboardConfig } from "@/lib/models/DashboardConfig";
import { Conversation } from "@/lib/models/Conversation";
import { Message } from "@/lib/models/Message";
import { Project } from "@/lib/models/Project";

export async function getDashboardConfig(projectId: string): Promise<IDashboardConfig | null> {
  await connectDB();
  return DashboardConfig.findOne({ projectId }).lean<IDashboardConfig>();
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

export async function getDashboardStats(projectId: string): Promise<DashboardStats> {
  await connectDB();

  const [totalConversations, totalMessages, project] = await Promise.all([
    Conversation.countDocuments({ projectId }),
    Message.countDocuments({ projectId }),
    Project.findById(projectId).lean(),
  ]);

  const p = project as unknown as { integrations?: { shopify?: { enabled?: boolean }; crm?: { enabled?: boolean } } } | null;
  const shopifyEnabled = !!p?.integrations?.shopify?.enabled;
  const crmEnabled = !!p?.integrations?.crm?.enabled;

  const shopifyOrders = shopifyEnabled
    ? [
        { id: "ORD-001", product: "AI Pro Plan", amount: 299, status: "fulfilled", customer: "John Doe" },
        { id: "ORD-002", product: "Starter Pack", amount: 49, status: "pending", customer: "Jane Smith" },
        { id: "ORD-003", product: "AI Pro Plan", amount: 299, status: "fulfilled", customer: "Bob Wilson" },
      ]
    : [];

  const crmLeads = crmEnabled
    ? [
        { id: "LEAD-001", name: "Alice Brown", email: "alice@example.com", stage: "qualified", value: 5000 },
        { id: "LEAD-002", name: "Tom Green", email: "tom@example.com", stage: "proposal", value: 12000 },
        { id: "LEAD-003", name: "Sara White", email: "sara@example.com", stage: "closed-won", value: 8500 },
      ]
    : [];

  return {
    totalConversations,
    totalMessages,
    activeIntegrations: (shopifyEnabled ? 1 : 0) + (crmEnabled ? 1 : 0),
    shopifyEnabled,
    crmEnabled,
    shopifyOrders,
    crmLeads,
  };
}
