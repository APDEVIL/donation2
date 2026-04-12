import { CheckCircle2, Clock, XCircle, AlertCircle, Truck, Package } from "lucide-react";
import { formatRelative } from "@/lib/utils";
import type { DonationStatus } from "@/server/lib/utils/donation-status";
import { STATUS_LABELS } from "@/server/lib/utils/donation-status";
import { cn } from "@/lib/utils";

const STATUS_ICONS: Record<DonationStatus, React.ElementType> = {
  pending:    Package,
  accepted:   CheckCircle2,
  in_transit: Truck,
  fulfilled:  CheckCircle2,
  expired:    AlertCircle,
  cancelled:  XCircle,
};

const STATUS_ICON_COLORS: Record<DonationStatus, string> = {
  pending:    "text-yellow-500",
  accepted:   "text-blue-500",
  in_transit: "text-orange-500",
  fulfilled:  "text-green-500",
  expired:    "text-gray-400",
  cancelled:  "text-red-500",
};

interface StatusLogEntry {
  id:         string;
  toStatus:   DonationStatus;
  fromStatus: DonationStatus | null;
  reason:     string | null;
  createdAt:  Date;
  changedBy?: { name: string } | null;
}

interface DonationStatusLogProps {
  logs: StatusLogEntry[];
}

export function DonationStatusLog({ logs }: DonationStatusLogProps) {
  if (logs.length === 0) return null;

  return (
    <div className="space-y-0">
      {logs.map((log, index) => {
        const Icon       = STATUS_ICONS[log.toStatus];
        const iconColor  = STATUS_ICON_COLORS[log.toStatus];
        const isLast     = index === logs.length - 1;

        return (
          <div key={log.id} className="flex gap-3">
            {/* Icon + connector line */}
            <div className="flex flex-col items-center">
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted", iconColor)}>
                <Icon className="h-4 w-4" />
              </div>
              {!isLast && <div className="w-px flex-1 bg-border" />}
            </div>

            {/* Content */}
            <div className={cn("pb-4", isLast && "pb-0")}>
              <p className="text-sm font-medium">
                {STATUS_LABELS[log.toStatus]}
              </p>
              {log.reason && (
                <p className="text-xs text-muted-foreground">{log.reason}</p>
              )}
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatRelative(log.createdAt)}
                {log.changedBy && (
                  <span>· by {log.changedBy.name}</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}