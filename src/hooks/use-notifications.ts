"use client";

import { api } from "@/trpc/react";
import { useSession } from "./use-session";

export function useNotifications() {
  const { isAuthenticated } = useSession();
  const utils = api.useUtils();

  const { data: notifications = [], isLoading } = api.notification.list.useQuery(
    { limit: 30, offset: 0 },
    {
      enabled:           isAuthenticated,
      refetchInterval:   30_000, // poll every 30s
      staleTime:         10_000,
    },
  );

  const { data: unreadCount = 0 } = api.notification.unreadCount.useQuery(
    undefined,
    {
      enabled:         isAuthenticated,
      refetchInterval: 30_000,
    },
  );

  const markRead = api.notification.markRead.useMutation({
    onSuccess: () => {
      void utils.notification.list.invalidate();
      void utils.notification.unreadCount.invalidate();
    },
  });

  const markAllRead = api.notification.markAllRead.useMutation({
    onSuccess: () => {
      void utils.notification.list.invalidate();
      void utils.notification.unreadCount.invalidate();
    },
  });

  return {
    notifications,
    unreadCount,
    isLoading,
    markRead:    (id: string) => markRead.mutate({ notificationId: id }),
    markAllRead: () => markAllRead.mutate(),
  };
}