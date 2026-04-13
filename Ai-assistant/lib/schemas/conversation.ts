import { z } from "zod";

export const CreateConversationSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  productInstanceId: z.string().min(1),
});
