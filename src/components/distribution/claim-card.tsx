import { Users, Clock, StickyNote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRelative } from "@/lib/utils";
import { cn } from "@/lib/utils";

type ClaimStatus = "pending" | "approved" | "rejected" | "picked_up" | "delivered";

const CLAIM_STATUS_STYLES: Record<ClaimStatus, string> = {
  pending:   "bg-yellow-100 text-yellow-800 border-yellow-200",
  approved:  "bg-blue-100 text-blue-800 border-blue-200",
  rejected:  "bg-red-100 text-red-800 border-red-200",
  picked_up: "bg-green-100 text-green-800 border-green-200",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  pending:   "Pending",
  approved:  "Approved",
  rejected:  "Rejected",
  picked_up: "Picked up",
  delivered: "Delivered",
};

interface ClaimCardProps {
  claim: {
    id:          string;
    status:      ClaimStatus;
    peopleCount: number;
    notes?:      string | null;
    createdAt:   Date;
    claimant?: {
      user?: { name: string; email: string } | null;
    } | null;
  };
  actionSlot?: React.ReactNode;
}

export function ClaimCard({ claim, actionSlot }: ClaimCardProps) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          {claim.claimant?.user && (
            <p className="font-medium">{claim.claimant.user.name}</p>
          )}
          {claim.claimant?.user?.email && (
            <p className="text-sm text-muted-foreground">{claim.claimant.user.email}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {claim.peopleCount} {claim.peopleCount === 1 ? "person" : "people"}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatRelative(claim.createdAt)}
            </span>
          </div>

          {claim.notes && (
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {claim.notes}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          <Badge
            variant="outline"
            className={cn(
              CLAIM_STATUS_STYLES[claim.status],
              "shrink-0",
            )}
          >
            {CLAIM_STATUS_LABELS[claim.status]}
          </Badge>
          {actionSlot}
        </div>
      </div>
    </div>
  );
}