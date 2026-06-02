import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDashboardStats, getGrowthData, getTagDistribution } from "@/services/dashboard.service";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserPlus, MessageSquare, Bell, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const [stats, growthData, tagDistribution] = await Promise.all([
    getDashboardStats(user.id),
    getGrowthData(user.id),
    getTagDistribution(user.id),
  ]);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your LinkedIn networking activity"
        action={
          <Link href="/connections/import">
            <Button>
              <UserPlus className="h-4 w-4" />
              Import Connections
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Connections"
          value={stats.totalConnections.toLocaleString()}
          description="All time"
          icon={Users}
        />
        <StatsCard
          title="New Connections"
          value={stats.newConnections}
          description="From latest import"
          icon={UserPlus}
          iconColor="bg-green-500"
        />
        <StatsCard
          title="Contacted"
          value={`${stats.contactRate}%`}
          description={`${stats.contactedConnections} connections`}
          icon={MessageSquare}
          iconColor="bg-blue-500"
        />
        <StatsCard
          title="Pending Follow-ups"
          value={stats.pendingFollowUps + stats.overdueReminders}
          description={`${stats.overdueReminders} overdue`}
          icon={Bell}
          iconColor={stats.overdueReminders > 0 ? "bg-red-500" : "bg-yellow-500"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <GrowthChart data={growthData} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Top Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tagDistribution.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tags assigned yet.</p>
            ) : (
              <div className="space-y-3">
                {tagDistribution.map((tag) => (
                  <div key={tag.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tag.color }} />
                      <span className="text-sm">{tag.name}</span>
                    </div>
                    <Badge variant="secondary">{tag.count}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet. Import your first connections to get started.</p>
          ) : (
            <div className="space-y-2">
              {stats.recentActivity.map((log, i) => (
                <div key={i} className="flex items-center gap-3 text-sm py-1.5 border-b last:border-0">
                  <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-muted-foreground">{log.action.replace(".", " → ")}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
