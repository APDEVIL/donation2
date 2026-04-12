import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { MyAchievementsList } from "@/app/_components/my-achievements-list";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy } from "lucide-react";

export const metadata: Metadata = { title: "My Achievements" };

export default async function MyAchievementsPage() {
  await api.achievement.myAchievements.prefetch();

  return (
    <HydrateClient>
      <PageWrapper>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">My achievements</h1>
              <p className="text-muted-foreground">
                Share your impact stories with the community
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard/achievements/new">
                <Trophy className="mr-2 h-4 w-4" />
                New achievement
              </Link>
            </Button>
          </div>
          <MyAchievementsList />
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}