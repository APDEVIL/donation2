"use client";

import Link from "next/link";
import {
  PackagePlus, CalendarRange, Trophy,
  Bell, BarChart2, ArrowRight,
} from "lucide-react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DonationCard } from "@/components/donation/donation-card";
import { EventCard } from "@/components/distribution/event-card";
import { AchievementCard } from "@/components/achievement/achievement-card";
import { ImpactSummary } from "@/components/stats/impact-summary";
import { Skeleton } from "@/components/ui/skeleton";
import { PageWrapper } from "@/components/layout/page-wrapper";

interface DashboardOverviewProps {
  role: "donor" | "owner";
}

export function DashboardOverview({ role }: DashboardOverviewProps) {
  return (
    <PageWrapper>
      {role === "donor"
        ? <DonorOverview />
        : <OwnerOverview />
      }
    </PageWrapper>
  );
}

// ── Donor overview ────────────────────────────────────────────────────────────

function DonorOverview() {
  const { data: donations = [], isLoading } = api.donation.myDonations.useQuery({
    limit: 4, offset: 0,
  });
  const { data: unread = 0 } = api.notification.unreadCount.useQuery();

  return (
    <div className="space-y-8">
      {/* Welcome + quick actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your dashboard</h1>
          <p className="text-muted-foreground">Track your donations and impact</p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/notifications">
                <Bell className="mr-1.5 h-4 w-4" />
                {unread} new
              </Link>
            </Button>
          )}
          <Button asChild size="sm">
            <Link href="/dashboard/donations/new">
              <PackagePlus className="mr-1.5 h-4 w-4" />
              New donation
            </Link>
          </Button>
        </div>
      </div>

      {/* Impact summary */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Your impact</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/impact">
              <BarChart2 className="mr-1.5 h-3.5 w-3.5" />
              Full report
            </Link>
          </Button>
        </div>
        <ImpactSummary />
      </div>

      {/* Recent donations */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Recent donations</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/donations">
              View all <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
              <span className="text-4xl">🍱</span>
              <p className="text-sm text-muted-foreground">No donations yet</p>
              <Button asChild size="sm">
                <Link href="/dashboard/donations/new">Post your first donation</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {donations.map((d) => (
              <DonationCard key={d.id} donation={d as any} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Owner overview ────────────────────────────────────────────────────────────

function OwnerOverview() {
  const { data: events = [], isLoading: eventsLoading } =
    api.distribution.myEvents.useQuery();

  const { data: achievements = [], isLoading: achievementsLoading } =
    api.achievement.myAchievements.useQuery();

  const { data: unread = 0 } = api.notification.unreadCount.useQuery();

  const recentEvents       = events.slice(0, 3);
  const recentAchievements = achievements.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Owner dashboard</h1>
          <p className="text-muted-foreground">Manage your events and achievements</p>
        </div>
        <div className="flex gap-2">
          {unread > 0 && (
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/notifications">
                <Bell className="mr-1.5 h-4 w-4" />
                {unread} new
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/achievements/new">
              <Trophy className="mr-1.5 h-4 w-4" />
              New achievement
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/dashboard/events/new">
              <CalendarRange className="mr-1.5 h-4 w-4" />
              New event
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total events
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{events.length}</p>
            <p className="text-xs text-muted-foreground">
              {events.filter((e) => e.isActive).length} active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{achievements.length}</p>
            <p className="text-xs text-muted-foreground">
              {achievements.filter((a) => a.isPublished).length} published
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total claims
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {events.reduce((acc, e) => acc + (e.claims?.length ?? 0), 0)}
            </p>
            <p className="text-xs text-muted-foreground">Across all events</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent events */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Recent events</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/events">
              View all <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        {eventsLoading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : recentEvents.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
              <span className="text-4xl">📦</span>
              <p className="text-sm text-muted-foreground">No events yet</p>
              <Button asChild size="sm">
                <Link href="/dashboard/events/new">Create your first event</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {recentEvents.map((e) => (
              <EventCard key={e.id} event={e as any} />
            ))}
          </div>
        )}
      </div>

      {/* Recent achievements */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Recent achievements</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/achievements">
              View all <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        {achievementsLoading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : recentAchievements.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
              <span className="text-4xl">🏆</span>
              <p className="text-sm text-muted-foreground">No achievements yet</p>
              <Button asChild size="sm">
                <Link href="/dashboard/achievements/new">Post first achievement</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {recentAchievements.map((a) => (
              <AchievementCard key={a.id} achievement={a as any} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}