import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getReminders } from "@/services/reminder.service";
import { PageHeader } from "@/components/shared/PageHeader";
import { RemindersClient } from "@/components/reminders/RemindersClient";

export default async function RemindersPage() {
  const { userId: clerkId } = await auth();
  if (!clerkId) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) redirect("/sign-in");

  const [pending, completed] = await Promise.all([
    getReminders(user.id, "PENDING"),
    getReminders(user.id, "COMPLETED"),
  ]);

  return (
    <div>
      <PageHeader
        title="Reminders"
        description="Manage your follow-up reminders"
      />
      <RemindersClient pending={pending as never} completed={completed as never} />
    </div>
  );
}
