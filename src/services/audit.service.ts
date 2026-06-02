import { prisma } from "@/lib/prisma";

interface AuditLogInput {
  userId: string;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, string | number | boolean | null>;
  ipAddress?: string;
  userAgent?: string;
}

export async function logAction(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        ...input,
        metadata: input.metadata as never,
      },
    });
  } catch {
    // Audit logging should never crash the app
  }
}
