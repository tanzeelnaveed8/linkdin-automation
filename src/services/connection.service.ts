import { prisma } from "@/lib/prisma";
import { type ConnectionFilters, type UpdateConnectionInput } from "@/schemas/connection.schema";
import { logAction } from "./audit.service";

export async function getConnections(userId: string, filters: ConnectionFilters) {
  const { search, status, tagId, isNew, page, limit, sortBy, sortOrder } = filters;
  const skip = (page - 1) * limit;

  const where = {
    userId,
    ...(status && { contactStatus: status }),
    ...(isNew !== undefined && { isNew }),
    ...(tagId && { tags: { some: { tagId } } }),
    ...(search && {
      OR: [
        { firstName: { contains: search, mode: "insensitive" as const } },
        { lastName: { contains: search, mode: "insensitive" as const } },
        { company: { contains: search, mode: "insensitive" as const } },
        { position: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [connections, total] = await Promise.all([
    prisma.connection.findMany({
      where,
      include: {
        tags: { include: { tag: true } },
        reminders: { where: { status: "PENDING" }, orderBy: { dueAt: "asc" }, take: 1 },
      },
      orderBy: { [sortBy]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.connection.count({ where }),
  ]);

  return {
    connections,
    total,
    pages: Math.ceil(total / limit),
    page,
  };
}

export async function getConnectionById(userId: string, id: string) {
  return prisma.connection.findFirst({
    where: { id, userId },
    include: {
      tags: { include: { tag: true } },
      reminders: { orderBy: { dueAt: "asc" } },
      messageHistory: { orderBy: { createdAt: "desc" }, take: 10, include: { template: true } },
    },
  });
}

export async function updateConnection(
  userId: string,
  id: string,
  data: UpdateConnectionInput
) {
  const connection = await prisma.connection.update({
    where: { id, userId },
    data: {
      ...data,
      contactedAt: data.contactStatus === "CONTACTED" && !data.contactedAt
        ? new Date()
        : data.contactedAt === null
        ? null
        : data.contactedAt
        ? new Date(data.contactedAt)
        : undefined,
    },
  });

  logAction({
    userId,
    action: "connection.update",
    entityType: "Connection",
    entityId: id,
    metadata: { fields: Object.keys(data).join(",") },
  });

  return connection;
}

export async function deleteConnection(userId: string, id: string) {
  await prisma.connection.delete({ where: { id, userId } });
  logAction({
    userId,
    action: "connection.delete",
    entityType: "Connection",
    entityId: id,
  });
}

export async function addTagToConnection(userId: string, connectionId: string, tagId: string) {
  await prisma.connectionTag.create({ data: { connectionId, tagId } });
}

export async function removeTagFromConnection(connectionId: string, tagId: string) {
  await prisma.connectionTag.delete({ where: { connectionId_tagId: { connectionId, tagId } } });
}

export async function getNewConnections(userId: string) {
  return prisma.connection.findMany({
    where: { userId, isNew: true },
    include: { tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
  });
}
