"use client";

import Link from "next/link";
import { Medal } from "lucide-react";
import { api } from "@/trpc/react";
import { DonorBadgeChip } from "@/components/user/donor-badge";
import { formatKg, formatNumber } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { LEADERBOARD_LIMIT } from "@/lib/constants";

const RANK_STYLES: Record<number, string> = {
  1: "text-yellow-500",
  2: "text-gray-400",
  3: "text-amber-600",
};

interface LeaderboardTableProps {
  limit?: number;
}

export function LeaderboardTable({ limit = LEADERBOARD_LIMIT }: LeaderboardTableProps) {
  const { data: entries = [], isLoading } = api.user.leaderboard.useQuery({ limit });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="ml-auto h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-xl border-2 border-dashed text-muted-foreground">
        <p className="text-sm">No donors yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <Link key={entry.donorId} href={`/donors/${entry.donorId}`}>
          <div className={cn(
            "flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50",
            entry.rank <= 3 && "border-l-4",
            entry.rank === 1 && "border-l-yellow-400",
            entry.rank === 2 && "border-l-gray-300",
            entry.rank === 3 && "border-l-amber-500",
          )}>
            {/* Rank */}
            <div className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold text-sm",
              entry.rank <= 3
                ? `${RANK_STYLES[entry.rank]} bg-muted`
                : "text-muted-foreground bg-muted",
            )}>
              {entry.rank <= 3
                ? <Medal className="h-4 w-4" />
                : entry.rank
              }
            </div>

            {/* Donor info */}
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium text-sm">Donor #{entry.donorId.slice(0, 8)}</p>
              <DonorBadgeChip badge={entry.badge} small />
            </div>

            {/* Stats */}
            <div className="text-right shrink-0">
              <p className="font-semibold text-sm">{formatKg(entry.totalKg)}</p>
              <p className="text-xs text-muted-foreground">
                {formatNumber(entry.totalDonations)} donations
              </p>
            </div>

            {/* Score */}
            <div className="hidden sm:block text-right shrink-0 min-w-[60px]">
              <p className="text-xs text-muted-foreground">Score</p>
              <p className="font-bold text-primary">{formatNumber(entry.impactScore)}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}