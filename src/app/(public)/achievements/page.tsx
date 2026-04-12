import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AchievementsContent } from "@/app/_components/achievements-content";

export const metadata: Metadata = { title: "Achievements" };

export default async function AchievementsPage() {
  await api.achievement.list.prefetch({ limit: 18, offset: 0 });

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Impact gallery</h1>
            <p className="mt-1 text-muted-foreground">
              Stories of food distributed and lives impacted
            </p>
          </div>
          <AchievementsContent />
        </div>
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}