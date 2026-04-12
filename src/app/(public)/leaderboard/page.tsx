import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LeaderboardTable } from "@/components/stats/leaderboard-table";
import { PlatformStatsBar } from "@/components/stats/platform-stats-bar";

export const metadata: Metadata = { title: "Leaderboard" };

export default async function LeaderboardPage() {
  await api.user.leaderboard.prefetch({ limit: 20 });
  await api.user.platformStats.prefetch();

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper narrow>
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
            <p className="mt-2 text-muted-foreground">
              Donors ranked by their total impact score
            </p>
          </div>

          {/* Platform stats */}
          <PlatformStatsBar />

          {/* Leaderboard */}
          <div>
            <h2 className="mb-4 text-lg font-semibold">Top donors</h2>
            <LeaderboardTable limit={20} />
          </div>
        </div>
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}