"use client";

import { Weight, UtensilsCrossed, Users, PackageCheck } from "lucide-react";
import { api } from "@/trpc/react";
import { formatKg, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function PlatformStatsBar() {
  const { data: stats, isLoading } = api.user.platformStats.useQuery();

  const items = [
    {
      icon:  PackageCheck,
      color: "text-blue-500 bg-blue-50",
      value: stats ? formatNumber(stats.totalFulfilledDonations) : "—",
      label: "Donations fulfilled",
    },
    {
      icon:  Weight,
      color: "text-orange-500 bg-orange-50",
      value: stats ? formatKg(stats.totalKgDistributed) : "—",
      label: "Food distributed",
    },
    {
      icon:  UtensilsCrossed,
      color: "text-green-500 bg-green-50",
      value: stats ? formatNumber(stats.estimatedMealsProvided) : "—",
      label: "Meals provided",
    },
    {
      icon:  Users,
      color: "text-purple-500 bg-purple-50",
      value: stats ? formatNumber(stats.estimatedPeopleImpacted) : "—",
      label: "People impacted",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {items.map(({ icon: Icon, color, value, label }) => (
        <div
          key={label}
          className="flex flex-col items-center gap-2 rounded-xl border bg-card p-5 text-center shadow-sm"
        >
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          {isLoading ? (
            <Skeleton className="h-7 w-16" />
          ) : (
            <p className="text-2xl font-bold tracking-tight">{value}</p>
          )}
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}