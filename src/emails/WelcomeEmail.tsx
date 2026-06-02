import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface WelcomeEmailProps {
  firstName: string;
}

export default function WelcomeEmail({ firstName }: WelcomeEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://linkedinassistant.app";

  return (
    <Html>
      <Head />
      <Preview>Welcome to LinkedIn Networking Assistant</Preview>
      <Body style={{ backgroundColor: "#f6f9fc", fontFamily: "sans-serif" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", padding: "40px 20px" }}>
          <Heading style={{ color: "#1d1d1f", fontSize: "24px" }}>
            Welcome, {firstName}!
          </Heading>
          <Text style={{ color: "#555", fontSize: "16px", lineHeight: "24px" }}>
            Your LinkedIn Networking Assistant is ready. Start by importing your LinkedIn
            connections CSV and create your first message template.
          </Text>
          <Section style={{ textAlign: "center", marginTop: "32px" }}>
            <Button
              href={`${appUrl}/connections/import`}
              style={{
                backgroundColor: "#6366f1",
                color: "#fff",
                padding: "12px 24px",
                borderRadius: "8px",
                textDecoration: "none",
                fontSize: "16px",
              }}
            >
              Import Your Connections
            </Button>
          </Section>
          <Text style={{ color: "#999", fontSize: "12px", marginTop: "40px" }}>
            You received this email because you signed up for LinkedIn Networking Assistant.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
