"use client";

import { api } from "@/trpc/react";
import { ImpactSummary } from "@/components/stats/impact-summary";
import { DonationStatusBadge } from "@/components/donation/donation-status-badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatKg, formatDate } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";

export function ImpactPageContent() {
  const { data: donations = [], isLoading } = api.donation.myDonations.useQuery({
    limit: 100, offset: 0,
  });

  const fulfilled = donations.filter((d) => d.status === "fulfilled");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My impact</h1>
        <p className="text-muted-foreground">
          Your contribution to reducing food waste
        </p>
      </div>

      {/* Impact summary widget */}
      <ImpactSummary />

      <Separator />

      {/* Fulfilled donations breakdown */}
      <div>
        <h2 className="mb-4 font-semibold">
          Fulfilled donations
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            ({fulfilled.length})
          </span>
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : fulfilled.length === 0 ? (
          <div className="flex min-h-[200px] items-center justify-center rounded-xl border-2 border-dashed text-muted-foreground">
            <p className="text-sm">No fulfilled donations yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fulfilled.map((d) => (
              <div key={d.id}
                className="flex items-center gap-4 rounded-xl border bg-card p-4">
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{d.title}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1">
                    <span>{CATEGORY_LABELS[d.category]}</span>
                    <span>{formatKg(d.quantityKg)}</span>
                    {d.servings && <span>~{d.servings} servings</span>}
                    <span>{formatDate(d.updatedAt)}</span>
                  </div>
                </div>
                <DonationStatusBadge status={d.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}