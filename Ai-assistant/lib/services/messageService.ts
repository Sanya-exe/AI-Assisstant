import { connectDB } from "@/lib/db/mongoose";
import { Message, IMessage } from "@/lib/models/Message";
import { Conversation } from "@/lib/models/Conversation";
import { Project } from "@/lib/models/Project";
import { getIntegrationContext, buildIntegrationPrompt } from "./integrationService";
import { generateAIResponse, buildSteps } from "./aiService";
import { Types } from "mongoose";

export async function getMessages(conversationId: string): Promise<IMessage[]> {
  await connectDB();
  return Message.find({ conversationId }).sort({ createdAt: 1 }).lean<IMessage[]>();
}

export async function sendMessage(
  conversationId: string,
  projectId: string,
  userId: string,
  content: string
): Promise<{ userMessage: IMessage; assistantMessage: IMessage }> {
  await connectDB();

  // Save user message
  const userMsg = await Message.create({
    conversationId: new Types.ObjectId(conversationId),
    projectId: new Types.ObjectId(projectId),
    role: "user",
    content,
    steps: [],
  });

  // Get conversation history for AI context (last 10 messages)
  const history = await Message.find({ conversationId })
    .sort({ createdAt: 1 })
    .limit(6)
    .lean<IMessage[]>();

  // Get project for integrations + live stats from MongoDB
  const [project, totalConversations, totalMessages] = await Promise.all([
    Project.findById(projectId).lean(),
    Conversation.countDocuments({ projectId }),
    Message.countDocuments({ projectId }),
  ]);

  const integrationCtx = project ? getIntegrationContext(project as Parameters<typeof getIntegrationContext>[0]) : {};
  const integrationPrompt = buildIntegrationPrompt(integrationCtx);

  // Append real-time DB stats so AI can answer questions about usage
  const statsContext = `\n--- Live Project Stats (from database) ---\nTotal Conversations (all users in project): ${totalConversations}\nTotal Messages Sent (all users in project): ${totalMessages}`;
  const fullContext = integrationPrompt + statsContext;

  const steps = buildSteps(integrationPrompt);

  // Map to AI chat format
  const chatHistory = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const aiContent = await generateAIResponse(chatHistory, fullContext);

  // Save assistant message
  const assistantMsg = await Message.create({
    conversationId: new Types.ObjectId(conversationId),
    projectId: new Types.ObjectId(projectId),
    role: "assistant",
    content: aiContent,
    steps,
  });

  // Update conversation title from first user message
  const msgCount = await Message.countDocuments({ conversationId });
  if (msgCount <= 2) {
    const title = content.slice(0, 60) + (content.length > 60 ? "…" : "");
    await Conversation.findByIdAndUpdate(conversationId, { title });
  }

  return {
    userMessage: userMsg.toObject() as IMessage,
    assistantMessage: assistantMsg.toObject() as IMessage,
  };
}
