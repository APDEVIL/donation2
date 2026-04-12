"use client";

import { Weight, UtensilsCrossed, PackageCheck } from "lucide-react";
import { DonorBadgeChip } from "./donor-badge";
import { formatKg, formatNumber } from "@/lib/utils";
import type { DonorImpact } from "@/types";

interface DonorImpactCardProps {
  impact: DonorImpact;
}

export function DonorImpactCard({ impact }: DonorImpactCardProps) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Impact score</p>
          <p className="text-3xl font-bold">{formatNumber(impact.impactScore)}</p>
        </div>
        <DonorBadgeChip badge={impact.badge} large />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 border-t pt-4">
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-blue-50">
            <PackageCheck className="h-4 w-4 text-blue-500" />
          </div>
          <p className="text-lg font-bold">{formatNumber(impact.totalDonations)}</p>
          <p className="text-xs text-muted-foreground">Donations</p>
        </div>
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-orange-50">
            <Weight className="h-4 w-4 text-orange-500" />
          </div>
          <p className="text-lg font-bold">{formatKg(impact.totalKg)}</p>
          <p className="text-xs text-muted-foreground">Food</p>
        </div>
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-green-50">
            <UtensilsCrossed className="h-4 w-4 text-green-500" />
          </div>
          <p className="text-lg font-bold">{formatNumber(impact.estimatedMeals)}</p>
          <p className="text-xs text-muted-foreground">Meals</p>
        </div>
      </div>
    </div>
  );
}