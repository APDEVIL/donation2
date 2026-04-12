import { cn, formatRelative } from "@/lib/utils";
import {
  CheckCircle2, XCircle, AlertCircle, Trophy,
  CalendarRange, Package, Truck,
} from "lucide-react";
import type { NotificationItem } from "@/types";

type NotificationType = NotificationItem["type"];

const NOTIF_ICONS: Record<NotificationType, React.ElementType> = {
  donation_accepted:        CheckCircle2,
  donation_fulfilled:       CheckCircle2,
  donation_expired:         AlertCircle,
  donation_cancelled:       XCircle,
  claim_approved:           CheckCircle2,
  claim_rejected:           XCircle,
  claim_picked_up:          Truck,
  new_achievement:          Trophy,
  new_distribution_event:   CalendarRange,
};

const NOTIF_ICON_COLORS: Record<NotificationType, string> = {
  donation_accepted:        "text-blue-500   bg-blue-50",
  donation_fulfilled:       "text-green-500  bg-green-50",
  donation_expired:         "text-gray-400   bg-gray-50",
  donation_cancelled:       "text-red-500    bg-red-50",
  claim_approved:           "text-blue-500   bg-blue-50",
  claim_rejected:           "text-red-500    bg-red-50",
  claim_picked_up:          "text-orange-500 bg-orange-50",
  new_achievement:          "text-yellow-500 bg-yellow-50",
  new_distribution_event:   "text-purple-500 bg-purple-50",
};

interface NotificationItemProps {
  notification: NotificationItem;
  onClick?:     () => void;
}

export function NotificationItemRow({
  notification,
  onClick,
}: NotificationItemProps) {
  const Icon       = NOTIF_ICONS[notification.type];
  const iconColor  = NOTIF_ICON_COLORS[notification.type];

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/60",
        !notification.isRead && "bg-primary/5 hover:bg-primary/10",
      )}
    >
      {/* Icon */}
      <div className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        iconColor,
      )}>
        <Icon className="h-4 w-4" />
      </div>

      {/* Content */}
      <div className="flex-1 space-y-0.5">
        <p className={cn(
          "text-sm leading-snug",
          !notification.isRead && "font-medium",
        )}>
          {notification.title}
        </p>
        <p className="text-xs text-muted-foreground leading-snug">
          {notification.message}
        </p>
        <p className="text-xs text-muted-foreground/70">
          {formatRelative(notification.createdAt)}
        </p>
      </div>

      {/* Unread dot */}
      {!notification.isRead && (
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
      )}
    </button>
  );
}