"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCheck, BellOff } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { toast } from "sonner";
import type { Notification } from "@prisma/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function NotificationsList({
  notifications,
}: {
  notifications: Notification[];
}) {
  const router = useRouter();

  async function markAll() {
    await fetch("/api/notifications", { method: "PATCH" });
    toast.success("Semua notifikasi ditandai dibaca.");
    router.refresh();
  }

  async function open(n: Notification) {
    if (!n.isRead) {
      await fetch(`/api/notifications/${n.id}`, { method: "PATCH" });
    }
    if (n.linkUrl) router.push(n.linkUrl);
    else router.refresh();
  }

  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div className="space-y-4">
      {hasUnread && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={markAll}>
            <CheckCheck className="h-4 w-4" />
            Tandai semua dibaca
          </Button>
        </div>
      )}

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12">
            <BellOff className="h-10 w-10 text-muted-foreground" />
            <p className="text-muted-foreground">Tidak ada notifikasi.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={cn(
                "w-full rounded-lg border bg-card p-4 text-left transition-colors hover:bg-accent",
                !n.isRead && "border-primary/40 bg-primary/5"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">
                  {!n.isRead && (
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-primary" />
                  )}
                  {n.title}
                </p>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(n.createdAt), {
                    addSuffix: true,
                    locale: localeId,
                  })}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
              {n.linkUrl && (
                <Link
                  href={n.linkUrl}
                  className="mt-1 inline-block text-xs text-primary hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  Buka tautan →
                </Link>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
