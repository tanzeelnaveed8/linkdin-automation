import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteTag } from "@/services/tag.service";
import { addTagToConnection, removeTagFromConnection } from "@/services/connection.service";

async function getUserId(clerkId: string) {
  const user = await prisma.user.findUnique({ where: { clerkId } });
  return user?.id;
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  await deleteTag(userId, id);
  return NextResponse.json({ success: true });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: tagId } = await params;
  const { connectionId, action } = await req.json();

  if (action === "remove") {
    await removeTagFromConnection(connectionId, tagId);
  } else {
    await addTagToConnection("", connectionId, tagId);
  }

  return NextResponse.json({ success: true });
}
