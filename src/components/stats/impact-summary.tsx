"use client";

import { Weight, UtensilsCrossed, PackageCheck, TrendingUp } from "lucide-react";
import { api } from "@/trpc/react";
import { DonorBadgeChip } from "@/components/user/donor-badge";
import { formatKg, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { DONOR_BADGES } from "@/lib/constants";

export function ImpactSummary() {
  const { data: impact, isLoading } = api.user.myImpact.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!impact) return null;

  // calculate progress to next badge
  const currentBadgeIdx = DONOR_BADGES.findIndex((b) => b.badge === impact.badge);
  const nextBadge        = DONOR_BADGES[currentBadgeIdx + 1];
  const currentBadge     = DONOR_BADGES[currentBadgeIdx];
  const progressPct      = nextBadge
    ? Math.min(
        100,
        ((impact.impactScore - (currentBadge?.minScore ?? 0)) /
          (nextBadge.minScore - (currentBadge?.minScore ?? 0))) *
          100,
      )
    : 100;

  const stats = [
    {
      icon:  PackageCheck,
      color: "text-blue-500 bg-blue-50",
      value: formatNumber(impact.totalDonations),
      label: "Donations",
    },
    {
      icon:  Weight,
      color: "text-orange-500 bg-orange-50",
      value: formatKg(impact.totalKg),
      label: "Food donated",
    },
    {
      icon:  UtensilsCrossed,
      color: "text-green-500 bg-green-50",
      value: formatNumber(impact.estimatedMeals),
      label: "Meals est.",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Badge + score */}
      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Your impact score</p>
            <p className="text-3xl font-bold tracking-tight">
              {formatNumber(impact.impactScore)}
            </p>
          </div>
          <DonorBadgeChip badge={impact.badge} large />
        </div>

        {nextBadge && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Progress to {nextBadge.label}
              </span>
              <span>
                {formatNumber(impact.impactScore)} / {formatNumber(nextBadge.minScore)}
              </span>
            </div>
            <Progress value={progressPct} className="h-2" />
          </div>
        )}

        {!nextBadge && (
          <p className="text-xs text-muted-foreground">
            🎉 You have reached the highest badge — Legend!
          </p>
        )}
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ icon: Icon, color, value, label }) => (
          <div key={label} className="rounded-xl border bg-card p-4 text-center shadow-sm">
            <div className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full ${color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <p className="text-lg font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}