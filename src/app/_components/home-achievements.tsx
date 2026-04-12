"use client";

import { api } from "@/trpc/react";
import { AchievementsGrid } from "@/components/achievement/achievements-grid";

export function HomeAchievements() {
  const { data: achievements = [], isLoading } = api.achievement.list.useQuery({
    limit: 6,
    offset: 0,
  });

  return (
    <AchievementsGrid
      achievements={achievements}
      isLoading={isLoading}
      emptyText="No achievements posted yet"
    />
  );
}