import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IWidget {
  type: "stat" | "table" | "integration";
  label: string;
  dataKey: string;
  extra?: Record<string, unknown>;
}

export interface ISection {
  id: string;
  title: string;
  order: number;
  widgets: IWidget[];
}

export interface IDashboardConfig extends Document {
  projectId: Types.ObjectId;
  title: string;
  sections: ISection[];
}

const WidgetSchema = new Schema<IWidget>(
  {
    type: { type: String, enum: ["stat", "table", "integration"], required: true },
    label: { type: String, required: true },
    dataKey: { type: String, required: true },
    extra: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const SectionSchema = new Schema<ISection>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    order: { type: Number, required: true },
    widgets: { type: [WidgetSchema], default: [] },
  },
  { _id: false }
);

const DashboardConfigSchema = new Schema<IDashboardConfig>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, unique: true },
    title: { type: String, required: true },
    sections: { type: [SectionSchema], default: [] },
  },
  { timestamps: true }
);

export const DashboardConfig: Model<IDashboardConfig> =
  mongoose.models.DashboardConfig ||
  mongoose.model<IDashboardConfig>("DashboardConfig", DashboardConfigSchema);
