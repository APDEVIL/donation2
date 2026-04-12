import { DonationCard } from "./donation-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DonationListItem } from "@/types";

interface DonationsGridProps {
  donations:  DonationListItem[];
  isLoading?: boolean;
  emptyText?: string;
}

export function DonationsGrid({
  donations,
  isLoading,
  emptyText = "No donations found",
}: DonationsGridProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <DonationCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (donations.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">🍱</span>
        <p className="text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {donations.map((donation) => (
        <DonationCard key={donation.id} donation={donation} />
      ))}
    </div>
  );
}

function DonationCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="space-y-1.5 pt-1">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <div className="border-t px-4 py-3">
        <Skeleton className="h-3 w-1/4" />
      </div>
    </div>
  );
}