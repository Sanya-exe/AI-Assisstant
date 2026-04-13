import { connectDB } from "@/lib/db/mongoose";
import { Conversation, IConversation } from "@/lib/models/Conversation";
import { Types } from "mongoose";

export async function listConversations(
  projectId: string,
  userId: string
): Promise<IConversation[]> {
  await connectDB();
  return Conversation.find({ projectId, userId })
    .sort({ updatedAt: -1 })
    .lean<IConversation[]>();
}

export async function getConversation(
  conversationId: string,
  projectId: string
): Promise<IConversation | null> {
  await connectDB();
  return Conversation.findOne({ _id: conversationId, projectId }).lean<IConversation>();
}

export async function createConversation(
  projectId: string,
  productInstanceId: string,
  userId: string,
  title = "New Conversation"
): Promise<IConversation> {
  await connectDB();
  const conv = await Conversation.create({
    projectId: new Types.ObjectId(projectId),
    productInstanceId: new Types.ObjectId(productInstanceId),
    userId: new Types.ObjectId(userId),
    title,
  });
  return conv.toObject() as IConversation;
}

export async function updateConversationTitle(
  conversationId: string,
  title: string
): Promise<void> {
  await connectDB();
  await Conversation.findByIdAndUpdate(conversationId, { title });
}
