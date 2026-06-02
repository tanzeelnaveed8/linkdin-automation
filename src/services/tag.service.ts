import { prisma } from "@/lib/prisma";
import { type CreateTagInput } from "@/schemas/tag.schema";
import { logAction } from "./audit.service";

export async function getTags(userId: string) {
  return prisma.tag.findMany({
    where: { userId },
    include: { _count: { select: { connections: true } } },
    orderBy: [{ isSystem: "desc" }, { name: "asc" }],
  });
}

export async function createTag(userId: string, data: CreateTagInput) {
  const tag = await prisma.tag.create({ data: { ...data, userId } });
  logAction({ userId, action: "tag.create", entityType: "Tag", entityId: tag.id });
  return tag;
}

export async function deleteTag(userId: string, id: string) {
  const tag = await prisma.tag.findFirst({ where: { id, userId } });
  if (tag?.isSystem) throw new Error("Cannot delete system tags");
  await prisma.tag.delete({ where: { id, userId } });
  logAction({ userId, action: "tag.delete", entityType: "Tag", entityId: id });
}

export async function ensureSystemTags(userId: string) {
  const systemTags = [
    { name: "Founder", color: "#ef4444" },
    { name: "CEO", color: "#f97316" },
    { name: "Recruiter", color: "#eab308" },
    { name: "Agency Owner", color: "#22c55e" },
    { name: "Client", color: "#3b82f6" },
    { name: "Prospect", color: "#8b5cf6" },
    { name: "Investor", color: "#ec4899" },
  ];

  for (const tag of systemTags) {
    await prisma.tag.upsert({
      where: { userId_name: { userId, name: tag.name } },
      create: { ...tag, userId, isSystem: true },
      update: {},
    });
  }
}
