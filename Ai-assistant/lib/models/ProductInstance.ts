import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IProductInstance extends Document {
  projectId: Types.ObjectId;
  namespace: string;
  productType: string;
  settings: Record<string, unknown>;
}

const ProductInstanceSchema = new Schema<IProductInstance>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    namespace: { type: String, required: true },
    productType: { type: String, required: true, default: "ai-sales-assistant" },
    settings: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const ProductInstance: Model<IProductInstance> =
  mongoose.models.ProductInstance ||
  mongoose.model<IProductInstance>("ProductInstance", ProductInstanceSchema);
