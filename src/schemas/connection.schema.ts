import { z } from "zod";

export const updateConnectionSchema = z.object({
  contactStatus: z
    .enum(["NOT_CONTACTED", "CONTACTED", "REPLIED", "FOLLOW_UP_NEEDED", "CONVERTED", "ARCHIVED"])
    .optional(),
  notes: z.string().max(5000).optional(),
  contactedAt: z.string().datetime().optional().nullable(),
});

export const connectionFiltersSchema = z.object({
  search: z.string().max(200).optional(),
  status: z
    .enum(["NOT_CONTACTED", "CONTACTED", "REPLIED", "FOLLOW_UP_NEEDED", "CONVERTED", "ARCHIVED"])
    .optional(),
  tagId: z.string().cuid().optional(),
  isNew: z.boolean().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  sortBy: z.enum(["firstName", "lastName", "company", "connectedOn", "createdAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type UpdateConnectionInput = z.infer<typeof updateConnectionSchema>;
export type ConnectionFilters = z.infer<typeof connectionFiltersSchema>;
