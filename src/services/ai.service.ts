import { openai } from "@/lib/openai";

interface ConnectionContext {
  firstName: string;
  lastName: string;
  company?: string | null;
  position?: string | null;
  notes?: string | null;
}

export async function generatePersonalizedMessage(
  connection: ConnectionContext,
  templateContent: string,
  tone: "professional" | "friendly" | "casual" = "professional"
): Promise<string> {
  const prompt = `You are a LinkedIn networking assistant. Personalize the following message template for the given person.

Person: ${connection.firstName} ${connection.lastName}
Company: ${connection.company ?? "Unknown"}
Job Title: ${connection.position ?? "Unknown"}

Template:
${templateContent}

Tone: ${tone}

Rules:
- Keep it concise (under 300 characters for LinkedIn)
- Sound genuine and personalized
- Do not make up facts about the person
- Replace template variables with actual values
- Return ONLY the final message, no explanations`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 300,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content?.trim() ?? templateContent;
}

export async function generateConnectionSummary(connection: ConnectionContext): Promise<string> {
  const prompt = `Write a 2-3 sentence professional summary of this LinkedIn connection to help remember them:

Name: ${connection.firstName} ${connection.lastName}
Company: ${connection.company ?? "Unknown"}
Position: ${connection.position ?? "Unknown"}
Notes: ${connection.notes ?? "None"}

Keep it factual, professional, and under 150 words. Return only the summary.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0.5,
  });

  return response.choices[0]?.message?.content?.trim() ?? "";
}

export async function generateFollowUpMessage(
  connection: ConnectionContext,
  previousMessage: string,
  daysSince: number
): Promise<string> {
  const prompt = `Generate a brief, natural LinkedIn follow-up message.

Person: ${connection.firstName} ${connection.lastName} at ${connection.company ?? "their company"}
Previous message sent ${daysSince} days ago:
"${previousMessage}"

Requirements:
- Reference the previous message naturally
- Keep it under 200 characters
- Sound human, not automated
- Include a clear next step or question
- Return ONLY the message text`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content?.trim() ?? "";
}
