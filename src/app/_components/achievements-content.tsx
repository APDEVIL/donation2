"use client";

import { api } from "@/trpc/react";
import { AchievementsGrid } from "@/components/achievement/achievements-grid";

export function AchievementsContent() {
  const { data: achievements = [], isLoading } = api.achievement.list.useQuery({
    limit: 18, offset: 0,
  });

  return (
    <AchievementsGrid
      achievements={achievements}
      isLoading={isLoading}
      emptyText="No achievements posted yet"
    />
  );
}