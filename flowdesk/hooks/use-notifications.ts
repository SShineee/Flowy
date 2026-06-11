"use client";

import useSWR from "swr";
import type { Notification } from "@prisma/client";

interface NotificationsPayload {
  data: {
    notifications: Notification[];
    unreadCount: number;
  } | null;
  error: string | null;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useNotifications() {
  const { data, error, isLoading, mutate } = useSWR<NotificationsPayload>(
    "/api/notifications",
    fetcher,
    { refreshInterval: 30_000 } // poll every 30 seconds
  );

  async function markAsRead(id: string) {
    await fetch(`/api/notifications/${id}`, { method: "PATCH" });
    await mutate();
  }

  async function markAllAsRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    await mutate();
  }

  return {
    notifications: data?.data?.notifications ?? [],
    unreadCount: data?.data?.unreadCount ?? 0,
    error,
    isLoading,
    markAsRead,
    markAllAsRead,
  };
}
