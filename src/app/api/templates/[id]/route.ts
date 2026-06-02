import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  duplicateTemplate,
} from "@/services/template.service";
import { updateTemplateSchema } from "@/schemas/template.schema";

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
  const template = await getTemplateById(userId, id);
  if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(template);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { id } = await params;

  if (body.action === "duplicate") {
    const copy = await duplicateTemplate(userId, id);
    return NextResponse.json(copy, { status: 201 });
  }

  const data = updateTemplateSchema.parse(body);
  const template = await updateTemplate(userId, id, data);
  return NextResponse.json(template);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = await getUserId(clerkId);
  if (!userId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await params;
  await deleteTemplate(userId, id);
  return NextResponse.json({ success: true });
}
