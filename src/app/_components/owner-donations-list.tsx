"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Eye, Loader2 } from "lucide-react";
import { api } from "@/trpc/react";
import { DonationStatusBadge } from "@/components/donation/donation-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatKg, formatDate } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { useState } from "react";

const STATUS_OPTIONS = [
  { value: "pending",    label: "Pending Pickup" },
  { value: "accepted",   label: "Accepted"       },
  { value: "in_transit", label: "In Transit"     },
  { value: "fulfilled",  label: "Fulfilled"      },
  { value: "cancelled",  label: "Cancelled"      },
] as const;

const FILTER_OPTIONS = [
  { value: "all",        label: "All statuses"   },
  ...STATUS_OPTIONS,
] as const;

function StatusControl({ donationId, currentStatus }: {
  donationId: string;
  currentStatus: string;
}) {
  const utils = api.useUtils();
  const { mutate, isPending } = api.donation.transitionStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      void utils.donation.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="flex items-center gap-1.5">
      <Select
        value={currentStatus}
        disabled={isPending}
        onValueChange={(val) => mutate({ donationId, toStatus: val as any })}
      >
        <SelectTrigger className="h-7 w-36 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s.value} value={s.value} className="text-xs">
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
    </div>
  );
}

export function OwnerDonationsList() {
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: donations = [], isLoading } = api.donation.list.useQuery({
    limit: 20,
    offset: 0,
    status: statusFilter === "all" ? undefined : statusFilter as any,
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">Filter:</p>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-40 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value} className="text-xs">
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="ml-auto text-xs text-muted-foreground">
          {donations.length} donation{donations.length !== 1 ? "s" : ""}
        </p>
      </div>

      {donations.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
          <span className="text-4xl">🍱</span>
          <p className="text-sm">No donations found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {donations.map((donation) => (
            <div
              key={donation.id}
              className="flex items-center gap-4 rounded-xl border bg-card p-4"
            >
              <div className="flex-1 min-w-0 space-y-1">
                {/* Title + badge */}
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium">{donation.title}</p>
                  <DonationStatusBadge status={donation.status} />
                </div>

                {/* Meta */}
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>{CATEGORY_LABELS[donation.category as keyof typeof CATEGORY_LABELS]}</span>
                  <span>{formatKg(donation.quantityKg)}</span>
                  <span>{donation.pickupCity}</span>
                  <span>Posted {formatDate(donation.createdAt)}</span>
                  {donation.donor && (
                    <span className="font-medium text-foreground">
                      by {donation.donor.name ?? "Unknown"}
                    </span>
                  )}
                </div>

                {/* Status control */}
                <div className="pt-1">
                  <StatusControl
                    donationId={donation.id}
                    currentStatus={donation.status}
                  />
                </div>
              </div>

              {/* View button */}
              <Button asChild variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <Link href={`/donations/${donation.id}`}>
                  <Eye className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}