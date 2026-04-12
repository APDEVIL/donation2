"use client";

import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { NotificationItemRow } from "@/components/notification/notification-item";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export function NotificationsPageContent() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    isLoading,
    markRead,
    markAllRead,
  } = useNotifications();

  function handleClick(notif: typeof notifications[number]) {
    if (!notif.isRead) markRead(notif.id);

    if (notif.referenceType && notif.referenceId) {
      const paths: Record<string, string> = {
        donation:    `/donations/${notif.referenceId}`,
        claim:       `/dashboard/claims`,
        achievement: `/achievements/${notif.referenceId}`,
        event:       `/events/${notif.referenceId}`,
      };
      const path = paths[notif.referenceType];
      if (path) router.push(path);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-muted-foreground">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}
            className="gap-1.5">
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        )}
      </div>

      <Separator />

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-muted-foreground">
          <span className="text-4xl">🔔</span>
          <p className="text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-1">
          {notifications.map((notif) => (
            <NotificationItemRow
              key={notif.id}
              notification={notif}
              onClick={() => handleClick(notif)}
            />
          ))}
        </div>
      )}
    </div>
  );
}