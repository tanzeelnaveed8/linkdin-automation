import { prisma } from "@/lib/prisma";
import { subWeeks, startOfWeek } from "date-fns";

export async function getDashboardStats(userId: string) {
  const [
    totalConnections,
    newConnections,
    contactedConnections,
    pendingFollowUps,
    overdueReminders,
    recentActivity,
  ] = await Promise.all([
    prisma.connection.count({ where: { userId } }),
    prisma.connection.count({ where: { userId, isNew: true } }),
    prisma.connection.count({ where: { userId, contactStatus: { in: ["CONTACTED", "REPLIED", "CONVERTED"] } } }),
    prisma.connection.count({ where: { userId, contactStatus: "FOLLOW_UP_NEEDED" } }),
    prisma.reminder.count({ where: { userId, status: "PENDING", dueAt: { lte: new Date() } } }),
    prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { action: true, entityType: true, createdAt: true },
    }),
  ]);

  return {
    totalConnections,
    newConnections,
    contactedConnections,
    pendingFollowUps,
    overdueReminders,
    recentActivity,
    contactRate: totalConnections > 0 ? Math.round((contactedConnections / totalConnections) * 100) : 0,
  };
}

export async function getGrowthData(userId: string, weeks = 12) {
  const weeklyData = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = startOfWeek(subWeeks(new Date(), i));
    const weekEnd = startOfWeek(subWeeks(new Date(), i - 1));

    const count = await prisma.connection.count({
      where: {
        userId,
        createdAt: { gte: weekStart, lt: weekEnd },
      },
    });

    weeklyData.push({
      week: weekStart.toISOString().slice(0, 10),
      connections: count,
    });
  }

  return weeklyData;
}

export async function getTagDistribution(userId: string) {
  const tags = await prisma.tag.findMany({
    where: { userId },
    include: { _count: { select: { connections: true } } },
    orderBy: { connections: { _count: "desc" } },
    take: 8,
  });

  return tags.map((t) => ({ name: t.name, count: t._count.connections, color: t.color }));
}
