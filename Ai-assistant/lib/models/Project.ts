import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProjectMember {
  userId: Types.ObjectId;
  role: "admin" | "member";
}

export interface IIntegrationConfig {
  enabled: boolean;
  mockData: Record<string, unknown>;
}

export interface IProject extends Document {
  name: string;
  slug: string;
  members: IProjectMember[];
  integrations: {
    shopify: IIntegrationConfig;
    crm: IIntegrationConfig;
  };
}

const MemberSchema = new Schema<IProjectMember>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["admin", "member"], default: "member" },
  },
  { _id: false }
);

const IntegrationSchema = new Schema(
  {
    enabled: { type: Boolean, default: false },
    mockData: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    members: { type: [MemberSchema], default: [] },
    integrations: {
      shopify: { type: IntegrationSchema, default: () => ({ enabled: false, mockData: {} }) },
      crm: { type: IntegrationSchema, default: () => ({ enabled: false, mockData: {} }) },
    },
  },
  { timestamps: true }
);

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
