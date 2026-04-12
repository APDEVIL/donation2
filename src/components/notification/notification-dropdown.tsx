"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCheck, Bell } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { NotificationItemRow } from "./notification-item";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function NotificationDropdown({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  function handleClick(notif: typeof notifications[number]) {
    if (!notif.isRead) markRead(notif.id);

    // navigate to reference if available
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

    onClose?.();
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <p className="font-semibold">Notifications</p>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => markAllRead()}
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      <Separator />

      {/* List */}
      <ScrollArea className="h-[380px]">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
            <Bell className="h-8 w-8 opacity-30" />
            <p className="text-sm">No notifications yet</p>
          </div>
        ) : (
          <div className="p-2">
            {notifications.map((notif) => (
              <NotificationItemRow
                key={notif.id}
                notification={notif}
                onClick={() => handleClick(notif)}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      <Separator />

      {/* Footer */}
      <div className="p-2">
        <Button asChild variant="ghost" className="w-full" size="sm" onClick={onClose}>
          <Link href="/dashboard/notifications">View all notifications</Link>
        </Button>
      </div>
    </div>
  );
}