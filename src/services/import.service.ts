import { prisma } from "@/lib/prisma";
import { type ParsedConnection } from "@/lib/csv-parser";
import { logAction } from "./audit.service";

export async function processImport(
  userId: string,
  fileName: string,
  connections: ParsedConnection[]
) {
  const importRecord = await prisma.import.create({
    data: {
      userId,
      fileName,
      totalRows: connections.length,
      status: "PROCESSING",
    },
  });

  try {
    // Get existing fingerprints for this user
    const existing = await prisma.connection.findMany({
      where: { userId },
      select: { fingerprint: true },
    });
    const existingFingerprints = new Set(existing.map((c) => c.fingerprint));

    let newCount = 0;
    let duplicateCount = 0;

    for (const conn of connections) {
      const isNew = !existingFingerprints.has(conn.fingerprint);
      if (isNew) newCount++;
      else duplicateCount++;

      await prisma.connection.upsert({
        where: {
          userId_fingerprint: { userId, fingerprint: conn.fingerprint },
        },
        create: {
          userId,
          fingerprint: conn.fingerprint,
          firstName: conn.firstName,
          lastName: conn.lastName,
          emailAddress: conn.emailAddress,
          company: conn.company,
          position: conn.position,
          connectedOn: conn.connectedOn,
          linkedinUrl: conn.linkedinUrl,
          isNew: true,
          importId: importRecord.id,
        },
        update: {
          // Update mutable fields but preserve tracking data
          company: conn.company,
          position: conn.position,
          emailAddress: conn.emailAddress,
          linkedinUrl: conn.linkedinUrl,
          isNew: false, // Don't re-flag as new on reimport
        },
      });
    }

    // Mark all previously "new" connections as not new, except this import's new ones
    await prisma.connection.updateMany({
      where: {
        userId,
        isNew: true,
        importId: { not: importRecord.id },
      },
      data: { isNew: false },
    });

    await prisma.import.update({
      where: { id: importRecord.id },
      data: {
        status: "COMPLETED",
        newConnections: newCount,
        duplicates: duplicateCount,
      },
    });

    logAction({
      userId,
      action: "connection.import",
      entityType: "Import",
      entityId: importRecord.id,
      metadata: { fileName, total: connections.length, newCount, duplicateCount },
    });

    return { importRecord, newCount, duplicateCount };
  } catch (error) {
    await prisma.import.update({
      where: { id: importRecord.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Unknown error",
      },
    });
    throw error;
  }
}

export async function getLatestImport(userId: string) {
  return prisma.import.findFirst({
    where: { userId, status: "COMPLETED" },
    orderBy: { createdAt: "desc" },
  });
}

export async function getImportHistory(userId: string) {
  return prisma.import.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}
