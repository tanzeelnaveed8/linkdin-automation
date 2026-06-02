import { prisma } from "@/lib/prisma";
import { type CreateReminderInput, type UpdateReminderInput } from "@/schemas/reminder.schema";
import { logAction } from "./audit.service";

export async function getReminders(userId: string, status?: string) {
  return prisma.reminder.findMany({
    where: { userId, ...(status && { status: status as never }) },
    include: {
      connection: { select: { id: true, firstName: true, lastName: true, company: true } },
    },
    orderBy: { dueAt: "asc" },
  });
}

export async function createReminder(userId: string, data: CreateReminderInput) {
  const reminder = await prisma.reminder.create({
    data: {
      userId,
      connectionId: data.connectionId,
      title: data.title,
      note: data.note,
      dueAt: new Date(data.dueAt),
    },
  });
  logAction({ userId, action: "reminder.create", entityType: "Reminder", entityId: reminder.id });
  return reminder;
}

export async function updateReminder(userId: string, id: string, data: UpdateReminderInput) {
  const reminder = await prisma.reminder.update({
    where: { id, userId },
    data: {
      ...data,
      dueAt: data.dueAt ? new Date(data.dueAt) : undefined,
    },
  });
  logAction({ userId, action: "reminder.update", entityType: "Reminder", entityId: id });
  return reminder;
}

export async function deleteReminder(userId: string, id: string) {
  await prisma.reminder.delete({ where: { id, userId } });
  logAction({ userId, action: "reminder.delete", entityType: "Reminder", entityId: id });
}

export async function getOverdueReminders() {
  return prisma.reminder.findMany({
    where: {
      status: "PENDING",
      dueAt: { lte: new Date() },
      emailSent: false,
    },
    include: {
      user: { select: { email: true, firstName: true } },
      connection: { select: { firstName: true, lastName: true } },
    },
  });
}
