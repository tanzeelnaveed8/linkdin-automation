import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getDashboardStats, getGrowthData, getTagDistribution } from "@/services/dashboard.service";

export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const [stats, growthData, tagDistribution] = await Promise.all([
    getDashboardStats(user.id),
    getGrowthData(user.id),
    getTagDistribution(user.id),
  ]);

  return NextResponse.json({ stats, growthData, tagDistribution });
}
