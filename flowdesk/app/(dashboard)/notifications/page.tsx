import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { NotificationsList } from "@/components/notifications/notifications-list";

export default async function NotificationsPage() {
  const user = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Notifikasi</h1>
        <p className="text-muted-foreground">
          Semua pemberitahuan untuk akun Anda.
        </p>
      </div>
      <NotificationsList notifications={notifications} />
    </div>
  );
}
