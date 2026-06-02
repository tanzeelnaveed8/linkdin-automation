import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getConnectionById, updateConnection, deleteConnection } from "@/services/connection.service";
import { updateConnectionSchema } from "@/schemas/connection.schema";

async function getUserId(clerkId: string) {
  const user = await prisma.user.findUnique({ where: { clerkId } });
  return user?.id;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  const connection = await getConnectionById(userId, id);
  if (!connection) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(connection);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = updateConnectionSchema.parse(body);
  const { id } = await params;
  const connection = await updateConnection(userId, id, data);
  return NextResponse.json(connection);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  await deleteConnection(userId, id);
  return NextResponse.json({ success: true });
}
