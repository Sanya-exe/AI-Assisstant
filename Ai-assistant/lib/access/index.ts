import { IProject } from "@/lib/models/Project";
import { Types } from "mongoose";

/**
 * Pure access-rule functions — no DB calls, no side effects.
 * All rules take plain data and return booleans.
 */

export function canViewProject(userId: string, project: IProject): boolean {
  return project.members.some(
    (m) => m.userId.toString() === userId
  );
}

export function canAccessAdmin(userId: string, project: IProject): boolean {
  return project.members.some(
    (m) => m.userId.toString() === userId && m.role === "admin"
  );
}

export function canManageConversation(
  userId: string,
  conversationUserId: Types.ObjectId | string
): boolean {
  return conversationUserId.toString() === userId;
}

export function isProjectAdmin(userId: string, project: IProject): boolean {
  return canAccessAdmin(userId, project);
}
