import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Append an entry to the audit trail. Call after every important mutation.
 * action: 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'REJECT' | ...
 */
export async function createAuditLog(
  userId: string,
  organizationId: string,
  action: string,
  entityType: string,
  entityId: string,
  metadata?: object
) {
  await prisma.auditLog.create({
    data: {
      userId,
      organizationId,
      action,
      entityType,
      entityId,
      metadata: (metadata ?? {}) as Prisma.InputJsonValue,
    },
  });
}
