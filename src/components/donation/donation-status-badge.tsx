import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DonationStatus } from "@/server/lib/utils/donation-status";
import { STATUS_LABELS } from "@/server/lib/utils/donation-status";

const STATUS_STYLES: Record<DonationStatus, string> = {
  pending:    "bg-yellow-100 text-yellow-800 border-yellow-200 hover:bg-yellow-100",
  accepted:   "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  in_transit: "bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100",
  fulfilled:  "bg-green-100 text-green-800 border-green-200 hover:bg-green-100",
  expired:    "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-100",
  cancelled:  "bg-red-100 text-red-800 border-red-200 hover:bg-red-100",
};

interface DonationStatusBadgeProps {
  status:     DonationStatus;
  className?: string;
}

export function DonationStatusBadge({ status, className }: DonationStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(STATUS_STYLES[status], className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}