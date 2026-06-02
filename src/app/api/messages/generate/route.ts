import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateMessage } from "@/services/message.service";

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { connectionId, templateId } = await req.json();
  if (!connectionId || !templateId) {
    return NextResponse.json({ error: "Missing connectionId or templateId" }, { status: 400 });
  }

  const result = await generateMessage(user.id, connectionId, templateId);
  return NextResponse.json(result);
}
