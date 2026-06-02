import { z } from "zod";

export const createTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  content: z.string().min(1).max(5000),
  category: z
    .enum([
      "CONNECTION_REQUEST",
      "FOLLOW_UP",
      "INTRODUCTION",
      "JOB_INQUIRY",
      "COLLABORATION",
      "THANK_YOU",
      "CUSTOM",
    ])
    .default("CUSTOM"),
  description: z.string().max(500).optional(),
});

export const updateTemplateSchema = createTemplateSchema.partial();

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
