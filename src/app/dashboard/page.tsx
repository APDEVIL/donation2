import type { Metadata } from "next";
import { getSession } from "@/server/better-auth/server";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { userProfile } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { api, HydrateClient } from "@/trpc/server";
import { DashboardOverview } from "@/app/_components/dashboard-overview";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const profile = await db.query.userProfile.findFirst({
    where: eq(userProfile.userId, session.user.id),
  });

  if (profile?.role === "donor") {
    await api.donation.myDonations.prefetch({ limit: 5, offset: 0 });
    await api.user.myImpact.prefetch();
  }

  if (profile?.role === "owner") {
    await api.distribution.myEvents.prefetch();
    await api.achievement.myAchievements.prefetch();
  }

  await api.notification.unreadCount.prefetch();

  return (
    <HydrateClient>
      <DashboardOverview role={profile?.role ?? "donor"} />
    </HydrateClient>
  );
}