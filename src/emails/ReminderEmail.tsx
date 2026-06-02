import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from "@react-email/components";
import { format } from "date-fns";

interface ReminderEmailProps {
  firstName: string;
  reminderTitle: string;
  connectionName: string;
  dueDate: string;
}

export default function ReminderEmail({
  firstName,
  reminderTitle,
  connectionName,
  dueDate,
}: ReminderEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://linkedinassistant.app";
  const formattedDate = format(new Date(dueDate), "MMMM d, yyyy");

  return (
    <Html>
      <Head />
      <Preview>Reminder: {reminderTitle}</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "40px 20px" }}>
          <Heading style={{ color: "#1d1d1f", fontSize: "24px" }}>
            Reminder: {reminderTitle}
          </Heading>
          <Text style={{ color: "#555", fontSize: "16px", lineHeight: "24px" }}>
            Hi {firstName}, you have a reminder due on <strong>{formattedDate}</strong>:
          </Text>
          <Text style={{ color: "#333", fontSize: "16px", fontWeight: "bold" }}>
            {reminderTitle} — {connectionName}
          </Text>
          <Button
            href={`${appUrl}/reminders`}
            style={{
              backgroundColor: "#6366f1",
              color: "#fff",
              padding: "12px 24px",
              borderRadius: "8px",
              textDecoration: "none",
              fontSize: "16px",
              marginTop: "24px",
              display: "inline-block",
            }}
          >
            View Reminder
          </Button>
          <Text style={{ color: "#999", fontSize: "12px", marginTop: "40px" }}>
            LinkedIn Networking Assistant — Manage your reminders in your dashboard.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
