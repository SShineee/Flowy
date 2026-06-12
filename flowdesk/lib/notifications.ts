import { prisma } from "@/lib/prisma";

/**
 * Create an in-app notification for a user.
 * Call after every business event: submitted, approved, rejected, SLA warning.
 * TODO Phase 3+: send email via Resend here as well.
 */
export async function notify(
  userId: string,
  organizationId: string,
  type: string,
  title: string,
  message: string,
  linkUrl?: string
) {
  await prisma.notification.create({
    data: {
      userId,
      organizationId,
      type,
      title,
      message,
      linkUrl,
      isRead: false,
    },
  });
}
