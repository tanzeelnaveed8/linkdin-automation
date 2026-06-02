import { resend, FROM_EMAIL } from "@/lib/resend";
import { render } from "@react-email/render";
import WelcomeEmail from "@/emails/WelcomeEmail";
import ReminderEmail from "@/emails/ReminderEmail";

export async function sendWelcomeEmail(to: string, firstName: string) {
  try {
    const html = await render(WelcomeEmail({ firstName }));
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: "Welcome to LinkedIn Networking Assistant!",
      html,
    });
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
}

export async function sendReminderEmail(
  to: string,
  firstName: string,
  reminderTitle: string,
  connectionName: string,
  dueDate: Date
) {
  try {
    const html = await render(
      ReminderEmail({ firstName, reminderTitle, connectionName, dueDate: dueDate.toISOString() })
    );
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `Reminder: ${reminderTitle}`,
      html,
    });
  } catch (error) {
    console.error("Failed to send reminder email:", error);
  }
}
