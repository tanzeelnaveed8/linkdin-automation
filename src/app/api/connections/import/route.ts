import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseLinkedInCSV } from "@/lib/csv-parser";
import { processImport } from "@/services/import.service";

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
  if (!file.name.endsWith(".csv")) {
    return NextResponse.json({ error: "Only CSV files are supported" }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
  }

  const content = await file.text();
  const { connections, errors, totalRows } = parseLinkedInCSV(content);

  if (connections.length === 0) {
    return NextResponse.json({ error: "No valid connections found in CSV", errors }, { status: 400 });
  }

  const result = await processImport(user.id, file.name, connections);

  return NextResponse.json({
    importId: result.importRecord.id,
    totalRows,
    newConnections: result.newCount,
    duplicates: result.duplicateCount,
    errors,
  });
}
