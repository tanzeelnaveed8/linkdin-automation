import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generatePersonalizedMessage, generateFollowUpMessage, generateConnectionSummary } from "@/services/ai.service";
import { z } from "zod";

const schema = z.object({
  type: z.enum(["personalize", "followup", "summarize"]),
  connectionId: z.string(),
  templateContent: z.string().optional(),
  previousMessage: z.string().optional(),
  daysSince: z.number().optional(),
  tone: z.enum(["professional", "friendly", "casual"]).optional(),
});

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { type, connectionId, templateContent, previousMessage, daysSince, tone } = schema.parse(body);

  const connection = await prisma.connection.findFirst({ where: { id: connectionId, userId: user.id } });
  if (!connection) return NextResponse.json({ error: "Connection not found" }, { status: 404 });

  let result: string;

  if (type === "personalize" && templateContent) {
    result = await generatePersonalizedMessage(connection, templateContent, tone ?? "professional");
  } else if (type === "followup" && previousMessage) {
    result = await generateFollowUpMessage(connection, previousMessage, daysSince ?? 7);
  } else if (type === "summarize") {
    result = await generateConnectionSummary(connection);
  } else {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  return NextResponse.json({ result });
}
