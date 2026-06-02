import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { prisma } from "@/lib/prisma";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [newConnectionCount, overdueCount] = await Promise.all([
    prisma.connection.count({ where: { userId: { not: undefined }, isNew: true } }).catch(() => 0),
    prisma.reminder
      .count({ where: { status: "PENDING", dueAt: { lte: new Date() } } })
      .catch(() => 0),
  ]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar newConnectionCount={newConnectionCount} overdueCount={overdueCount} />
      <div className="flex flex-1 flex-col overflow-hidden lg:pl-64">
        <TopBar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto max-w-7xl px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
