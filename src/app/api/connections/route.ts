import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getConnections } from "@/services/connection.service";
import { connectionFiltersSchema } from "@/schemas/connection.schema";

export async function GET(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const searchParams = Object.fromEntries(req.nextUrl.searchParams.entries());
  const filters = connectionFiltersSchema.parse({
    ...searchParams,
    isNew: searchParams.isNew === "true" ? true : searchParams.isNew === "false" ? false : undefined,
  });

  const data = await getConnections(user.id, filters);
  return NextResponse.json(data);
}
