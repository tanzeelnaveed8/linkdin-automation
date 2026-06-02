import { NextResponse } from "next/server";
import { getOverdueReminders } from "@/services/reminder.service";
import { sendReminderEmail } from "@/services/email.service";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const overdueReminders = await getOverdueReminders();

  for (const reminder of overdueReminders) {
    try {
      await sendReminderEmail(
        reminder.user.email,
        reminder.user.firstName ?? "there",
        reminder.title,
        `${reminder.connection.firstName} ${reminder.connection.lastName}`,
        reminder.dueAt
      );

      await prisma.reminder.update({
        where: { id: reminder.id },
        data: { emailSent: true, emailSentAt: new Date(), status: "OVERDUE" },
      });
    } catch (err) {
      console.error(`Failed to send reminder ${reminder.id}:`, err);
    }
  }

  return NextResponse.json({ processed: overdueReminders.length });
}
