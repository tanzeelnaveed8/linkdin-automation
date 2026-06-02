import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updateReminder, deleteReminder } from "@/services/reminder.service";
import { updateReminderSchema } from "@/schemas/reminder.schema";

async function getUserId(clerkId: string) {
  const user = await prisma.user.findUnique({ where: { clerkId } });
  return user?.id;
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = updateReminderSchema.parse(body);
  const { id } = await params;
  const reminder = await updateReminder(userId, id, data);
  return NextResponse.json(reminder);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  await deleteReminder(userId, id);
  return NextResponse.json({ success: true });
}
