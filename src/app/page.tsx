import Link from "next/link";
import { Suspense } from "react";
import { api, HydrateClient } from "@/trpc/server";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PlatformStatsBar } from "@/components/stats/platform-stats-bar";
import { LeaderboardTable } from "@/components/stats/leaderboard-table";
import { DonationsGrid } from "@/components/donation/donations-grid";
import { AchievementsGrid } from "@/components/achievement/achievements-grid";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import { HeroSection } from "@/app/_components/hero-section";
import { HomeDonations } from "@/app/_components/home-donations";
import { HomeAchievements } from "@/app/_components/home-achievements";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";

export default async function HomePage() {
  await api.user.platformStats.prefetch();
  await api.donation.gallery.prefetch({ limit: 8, offset: 0 });
  await api.achievement.list.prefetch({ limit: 6, offset: 0 });
  await api.user.leaderboard.prefetch({ limit: 5 });

  return (
    <HydrateClient>
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <HeroSection />

      <PageWrapper>
        <div className="space-y-20">

          {/* ── Platform stats ─────────────────────────────────────────── */}
          <section>
            <PlatformStatsBar />
          </section>

          {/* ── Recent donations gallery ────────────────────────────────── */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Recent donations
                </h2>
                <p className="mt-1 text-muted-foreground">
                  Food available right now — claim before it expires
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/donations">View all</Link>
              </Button>
            </div>
            <HomeDonations />
          </section>

          {/* ── Impact achievements ─────────────────────────────────────── */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Impact stories
                </h2>
                <p className="mt-1 text-muted-foreground">
                  Real outcomes from our distribution network
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/achievements">View all</Link>
              </Button>
            </div>
            <HomeAchievements />
          </section>

          {/* ── Leaderboard preview ─────────────────────────────────────── */}
          <section className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Top donors
                </h2>
                <p className="mt-1 text-muted-foreground">
                  Our most impactful contributors this month
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/leaderboard">Full leaderboard</Link>
              </Button>
            </div>
            <LeaderboardTable limit={5} />
          </section>

          {/* ── CTA banner ──────────────────────────────────────────────── */}
          <section className="overflow-hidden rounded-2xl bg-primary px-8 py-12 text-center text-primary-foreground">
            <h2 className="text-3xl font-bold tracking-tight">
              Ready to make a difference?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-primary-foreground/80">
              Join {APP_NAME} today — donate surplus food, run distribution
              events, and track the real impact you create in your community.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link href="/sign-up">Get started free</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link href="/donations">Browse donations</Link>
              </Button>
            </div>
          </section>

        </div>
      </PageWrapper>

      <Footer />
    </HydrateClient>
  );
}