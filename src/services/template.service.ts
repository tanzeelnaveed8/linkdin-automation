import { prisma } from "@/lib/prisma";
import { type CreateTemplateInput, type UpdateTemplateInput } from "@/schemas/template.schema";
import { logAction } from "./audit.service";

export async function getTemplates(userId: string, category?: string) {
  return prisma.template.findMany({
    where: { userId, ...(category && { category: category as never }) },
    orderBy: [{ isDefault: "desc" }, { usageCount: "desc" }, { createdAt: "desc" }],
  });
}

export async function getTemplateById(userId: string, id: string) {
  return prisma.template.findFirst({ where: { id, userId } });
}

export async function createTemplate(userId: string, data: CreateTemplateInput) {
  const template = await prisma.template.create({ data: { ...data, userId } });
  logAction({ userId, action: "template.create", entityType: "Template", entityId: template.id });
  return template;
}

export async function updateTemplate(userId: string, id: string, data: UpdateTemplateInput) {
  const template = await prisma.template.update({ where: { id, userId }, data });
  logAction({ userId, action: "template.update", entityType: "Template", entityId: id });
  return template;
}

export async function deleteTemplate(userId: string, id: string) {
  await prisma.template.delete({ where: { id, userId } });
  logAction({ userId, action: "template.delete", entityType: "Template", entityId: id });
}

export async function duplicateTemplate(userId: string, id: string) {
  const original = await prisma.template.findFirst({ where: { id, userId } });
  if (!original) throw new Error("Template not found");

  const copy = await prisma.template.create({
    data: {
      userId,
      name: `${original.name} (Copy)`,
      content: original.content,
      category: original.category,
      description: original.description ?? undefined,
    },
  });
  return copy;
}

export async function incrementTemplateUsage(id: string) {
  await prisma.template.update({ where: { id }, data: { usageCount: { increment: 1 } } });
}
