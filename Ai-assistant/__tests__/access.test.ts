import { canViewProject, canAccessAdmin, canManageConversation } from "@/lib/access";
import { Types } from "mongoose";
import { IProject } from "@/lib/models/Project";

function makeProject(members: Array<{ userId: string; role: "admin" | "member" }>): IProject {
  return {
    _id: new Types.ObjectId(),
    name: "Test Project",
    slug: "test-project",
    members: members.map((m) => ({
      userId: new Types.ObjectId(m.userId.padStart(24, "0")),
      role: m.role,
    })),
    integrations: {
      shopify: { enabled: false, mockData: {} },
      crm: { enabled: false, mockData: {} },
    },
  } as unknown as IProject;
}

const ADMIN_ID = "a".repeat(24);
const MEMBER_ID = "b".repeat(24);
const OUTSIDER_ID = "c".repeat(24);

describe("canViewProject", () => {
  const project = makeProject([
    { userId: ADMIN_ID, role: "admin" },
    { userId: MEMBER_ID, role: "member" },
  ]);

  it("returns true for admin", () => {
    expect(canViewProject(ADMIN_ID, project)).toBe(true);
  });

  it("returns true for member", () => {
    expect(canViewProject(MEMBER_ID, project)).toBe(true);
  });

  it("returns false for outsider", () => {
    expect(canViewProject(OUTSIDER_ID, project)).toBe(false);
  });
});

describe("canAccessAdmin", () => {
  const project = makeProject([
    { userId: ADMIN_ID, role: "admin" },
    { userId: MEMBER_ID, role: "member" },
  ]);

  it("returns true for admin", () => {
    expect(canAccessAdmin(ADMIN_ID, project)).toBe(true);
  });

  it("returns false for member", () => {
    expect(canAccessAdmin(MEMBER_ID, project)).toBe(false);
  });

  it("returns false for outsider", () => {
    expect(canAccessAdmin(OUTSIDER_ID, project)).toBe(false);
  });
});

describe("canManageConversation", () => {
  it("returns true when userId matches", () => {
    expect(canManageConversation(ADMIN_ID, new Types.ObjectId(ADMIN_ID))).toBe(true);
  });

  it("returns false when userId does not match", () => {
    expect(canManageConversation(ADMIN_ID, new Types.ObjectId(MEMBER_ID))).toBe(false);
  });
});
