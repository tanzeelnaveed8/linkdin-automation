import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateBulkMessages } from "@/services/message.service";
import { z } from "zod";

const bulkSchema = z.object({
  connectionIds: z.array(z.string()).min(1).max(50),
  templateId: z.string(),
});

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { connectionIds, templateId } = bulkSchema.parse(body);

  const results = await generateBulkMessages(user.id, connectionIds, templateId);
  return NextResponse.json(results);
}
