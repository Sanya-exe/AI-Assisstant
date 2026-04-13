import mongoose from "mongoose";
import * as dotenv from "dotenv";
import { resolve } from "path";

// Load .env.local
dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌  MONGODB_URI not set in .env.local");
  process.exit(1);
}

// ---- inline model definitions to avoid Next.js import issues ----
const UserSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true, lowercase: true } });
const MemberSchema = new mongoose.Schema({ userId: mongoose.Schema.Types.ObjectId, role: String }, { _id: false });
const IntegrationSchema = new mongoose.Schema({ enabled: Boolean, mockData: mongoose.Schema.Types.Mixed }, { _id: false });
const ProjectSchema = new mongoose.Schema({
  name: String,
  slug: { type: String, unique: true },
  members: [MemberSchema],
  integrations: {
    shopify: { type: IntegrationSchema, default: () => ({ enabled: false, mockData: {} }) },
    crm:     { type: IntegrationSchema, default: () => ({ enabled: false, mockData: {} }) },
  },
});
const ProductInstanceSchema = new mongoose.Schema({
  projectId: mongoose.Schema.Types.ObjectId,
  namespace: String,
  productType: String,
  settings: mongoose.Schema.Types.Mixed,
});
const ConversationSchema = new mongoose.Schema({
  projectId: mongoose.Schema.Types.ObjectId,
  productInstanceId: mongoose.Schema.Types.ObjectId,
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
}, { timestamps: true });
const MessageSchema = new mongoose.Schema({
  conversationId: mongoose.Schema.Types.ObjectId,
  projectId: mongoose.Schema.Types.ObjectId,
  role: String,
  content: String,
  steps: [String],
}, { timestamps: true });
const WidgetSchema = new mongoose.Schema({ type: String, label: String, dataKey: String, extra: mongoose.Schema.Types.Mixed }, { _id: false });
const SectionSchema = new mongoose.Schema({ id: String, title: String, order: Number, widgets: [WidgetSchema] }, { _id: false });
const DashboardConfigSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, unique: true },
  title: String,
  sections: [SectionSchema],
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Project = mongoose.models.Project || mongoose.model("Project", ProjectSchema);
const ProductInstance = mongoose.models.ProductInstance || mongoose.model("ProductInstance", ProductInstanceSchema);
const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", ConversationSchema);
const Message = mongoose.models.Message || mongoose.model("Message", MessageSchema);
const DashboardConfig = mongoose.models.DashboardConfig || mongoose.model("DashboardConfig", DashboardConfigSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI as string);
  console.log("✅  Connected to MongoDB");

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    ProductInstance.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    DashboardConfig.deleteMany({}),
  ]);
  console.log("🗑️   Cleared existing data");

  // Create users
  const admin = await User.create({ name: "Admin User", email: "admin@demo.com" });
  const member = await User.create({ name: "Member User", email: "member@demo.com" });
  console.log("👤  Created users:", admin.email, member.email);

  // Create projects
  const acme = await Project.create({
    name: "Acme Corp",
    slug: "acme-corp",
    members: [
      { userId: admin._id, role: "admin" },
      { userId: member._id, role: "member" },
    ],
    integrations: {
      shopify: {
        enabled: true,
        mockData: {
          orders: [
            { id: "ORD-001", product: "AI Pro Plan", amount: 299, status: "fulfilled", customer: "John Doe" },
            { id: "ORD-002", product: "Starter Pack", amount: 49, status: "pending", customer: "Jane Smith" },
          ],
          totalRevenue: 348,
        },
      },
      crm: {
        enabled: true,
        mockData: {
          leads: [
            { id: "LEAD-001", name: "Alice Brown", email: "alice@example.com", stage: "qualified", value: 5000 },
            { id: "LEAD-002", name: "Tom Green", email: "tom@example.com", stage: "proposal", value: 12000 },
          ],
          totalLeads: 2,
        },
      },
    },
  });

  const beta = await Project.create({
    name: "Beta Inc",
    slug: "beta-inc",
    members: [
      { userId: admin._id, role: "admin" },
    ],
    integrations: {
      shopify: { enabled: false, mockData: {} },
      crm: { enabled: true, mockData: {} },
    },
  });
  console.log("🏢  Created projects:", acme.slug, beta.slug);

  // Create product instances
  const acmeInstance = await ProductInstance.create({
    projectId: acme._id,
    namespace: "acme-ai-assistant",
    productType: "ai-sales-assistant",
    settings: { model: "gemini-1.5-flash", maxTokens: 1000 },
  });
  const betaInstance = await ProductInstance.create({
    projectId: beta._id,
    namespace: "beta-ai-assistant",
    productType: "ai-sales-assistant",
    settings: { model: "gemini-1.5-flash", maxTokens: 1000 },
  });
  console.log("🔧  Created product instances");

  // Create sample conversations and messages
  const acmeConv = await Conversation.create({
    projectId: acme._id,
    productInstanceId: acmeInstance._id,
    userId: admin._id,
    title: "What are our top selling products?",
  });
  await Message.create({
    conversationId: acmeConv._id,
    projectId: acme._id,
    role: "user",
    content: "What are our top selling products?",
    steps: [],
  });
  await Message.create({
    conversationId: acmeConv._id,
    projectId: acme._id,
    role: "assistant",
    content: "Based on your Shopify data, your top selling product is the **AI Pro Plan** at $299 with 2 fulfilled orders. The Starter Pack at $49 has 1 pending order. Total revenue so far: $348.",
    steps: ["Analyzing your request...", "Fetching Shopify order data...", "Generating response..."],
  });
  console.log("💬  Created sample conversations");

  // Create dashboard configs
  // ACME — full dashboard with stats, tables, integration toggles
  await DashboardConfig.create({
    projectId: acme._id,
    title: "Acme Corp — Sales Dashboard",
    sections: [
      {
        id: "overview",
        title: "Overview",
        order: 1,
        widgets: [
          { type: "stat", label: "Total Conversations", dataKey: "totalConversations" },
          { type: "stat", label: "Total Messages", dataKey: "totalMessages" },
          { type: "stat", label: "Active Integrations", dataKey: "activeIntegrations" },
        ],
      },
      {
        id: "integrations",
        title: "Integration Controls",
        order: 2,
        widgets: [
          { type: "integration", label: "Shopify Integration", dataKey: "shopify" },
          { type: "integration", label: "CRM Integration", dataKey: "crm" },
        ],
      },
      {
        id: "shopify-data",
        title: "Shopify Orders",
        order: 3,
        widgets: [
          { type: "table", label: "Recent Orders", dataKey: "shopifyOrders" },
        ],
      },
      {
        id: "crm-data",
        title: "CRM Leads",
        order: 4,
        widgets: [
          { type: "table", label: "Active Leads", dataKey: "crmLeads" },
        ],
      },
    ],
  });

  // BETA — minimal dashboard
  await DashboardConfig.create({
    projectId: beta._id,
    title: "Beta Inc — Analytics",
    sections: [
      {
        id: "overview",
        title: "Overview",
        order: 1,
        widgets: [
          { type: "stat", label: "Conversations", dataKey: "totalConversations" },
          { type: "stat", label: "Messages Sent", dataKey: "totalMessages" },
        ],
      },
      {
        id: "crm",
        title: "CRM",
        order: 2,
        widgets: [
          { type: "integration", label: "CRM Integration", dataKey: "crm" },
          { type: "table", label: "CRM Leads", dataKey: "crmLeads" },
        ],
      },
    ],
  });
  console.log("📊  Created dashboard configs");

  console.log("\n✅  Seed complete!");
  console.log("   Login as admin:  admin@demo.com");
  console.log("   Login as member: member@demo.com");
  console.log("   Projects: /acme-corp  /beta-inc");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
