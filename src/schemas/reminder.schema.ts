import { z } from "zod";

export const createReminderSchema = z.object({
  connectionId: z.string().cuid(),
  title: z.string().min(1).max(200),
  note: z.string().max(2000).optional(),
  dueAt: z.string().datetime(),
});

export const updateReminderSchema = z.object({
  status: z.enum(["PENDING", "COMPLETED", "DISMISSED", "OVERDUE"]).optional(),
  title: z.string().min(1).max(200).optional(),
  note: z.string().max(2000).optional().nullable(),
  dueAt: z.string().datetime().optional(),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
export type UpdateReminderInput = z.infer<typeof updateReminderSchema>;
