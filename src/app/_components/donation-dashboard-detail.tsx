"use client";

import { notFound } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/trpc/react";
import { DonationDetailView } from "@/components/donation/donation-detail";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getNextStates, getStatusLabel } from "@/server/lib/utils/donation-status";
import type { DonationStatus } from "@/server/lib/utils/donation-status";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function DonationDashboardDetail({ id }: { id: string }) {
  const utils = api.useUtils();
  const [toStatus, setToStatus] = useState<DonationStatus | "">("");

  const { data: donation, isLoading } = api.donation.getById.useQuery({ id });

  const transition = api.donation.transitionStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      void utils.donation.getById.invalidate({ id });
      setToStatus("");
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] rounded-xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  if (!donation) return notFound();

  const nextStates = getNextStates(donation.status);

  const actionSlot = nextStates.length > 0 ? (
    <div className="flex items-center gap-3 rounded-lg border bg-muted/40 p-4">
      <Select
        value={toStatus}
        onValueChange={(v) => setToStatus(v as DonationStatus)}
      >
        <SelectTrigger className="flex-1">
          <SelectValue placeholder="Change status to..." />
        </SelectTrigger>
        <SelectContent>
          {nextStates.map((s) => (
            <SelectItem key={s} value={s}>
              {getStatusLabel(s)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        disabled={!toStatus || transition.isPending}
        onClick={() =>
          toStatus && transition.mutate({ donationId: id, toStatus })
        }
      >
        {transition.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Update
      </Button>
    </div>
  ) : null;

  return (
    <DonationDetailView
      donation={donation}
      showStatusLog
      actionSlot={actionSlot}
    />
  );
}