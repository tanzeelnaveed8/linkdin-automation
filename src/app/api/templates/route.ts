import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTemplates, createTemplate } from "@/services/template.service";
import { createTemplateSchema } from "@/schemas/template.schema";

export async function GET(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const category = req.nextUrl.searchParams.get("category") ?? undefined;
  const templates = await getTemplates(user.id, category);
  return NextResponse.json(templates);
}

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const data = createTemplateSchema.parse(body);
  const template = await createTemplate(user.id, data);
  return NextResponse.json(template, { status: 201 });
}
