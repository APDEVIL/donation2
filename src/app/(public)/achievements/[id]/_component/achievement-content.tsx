"use client";

import { notFound } from "next/navigation";
import { api } from "@/trpc/react";
import { AchievementDetailView } from "@/components/achievement/achievement-detail";
import { Skeleton } from "@/components/ui/skeleton";

export function AchievementContent({ id }: { id: string }) {
  const { data: achievement, isLoading } = api.achievement.getById.useQuery({ id });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    );
  }

  if (!achievement) return notFound();

  return <AchievementDetailView achievement={achievement} />;
}