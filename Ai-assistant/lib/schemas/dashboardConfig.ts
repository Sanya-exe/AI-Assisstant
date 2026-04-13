import { z } from "zod";

export const WidgetSchema = z.object({
  type: z.enum(["stat", "table", "integration"]),
  label: z.string().min(1),
  dataKey: z.string().min(1),
  extra: z.record(z.string(), z.unknown()).optional(),
});

export const SectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  order: z.number().int().nonnegative(),
  widgets: z.array(WidgetSchema),
});

export const DashboardConfigSchema = z.object({
  title: z.string().min(1),
  sections: z.array(SectionSchema),
});

export const ToggleIntegrationSchema = z.object({
  integration: z.enum(["shopify", "crm"]),
  enabled: z.boolean(),
});
