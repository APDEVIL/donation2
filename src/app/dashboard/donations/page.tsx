import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { MyDonationsList } from "@/app/_components/my-donations-list";
import { OwnerDonationsList } from "@/app/_components/owner-donations-list";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PackagePlus } from "lucide-react";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { userProfile } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Donations" };

export default async function MyDonationsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  // ✅ role lives in userProfile, not session
  const profile = await db.query.userProfile.findFirst({
    where: eq(userProfile.userId, session.user.id),
  });

  const isOwner = profile?.role === "owner";

  if (isOwner) {
    await api.donation.allDonations.prefetch({ limit: 20, offset: 0 });
  } else {
    await api.donation.myDonations.prefetch({ limit: 20, offset: 0 });
  }

  return (
    <HydrateClient>
      <PageWrapper>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {isOwner ? "All donations" : "My donations"}
              </h1>
              <p className="text-muted-foreground">
                {isOwner
                  ? "View and manage all donor submissions"
                  : "Manage and track all your food donations"}
              </p>
            </div>
            {!isOwner && (
              <Button asChild>
                <Link href="/dashboard/donations/new">
                  <PackagePlus className="mr-2 h-4 w-4" />
                  New donation
                </Link>
              </Button>
            )}
          </div>

          {isOwner ? <OwnerDonationsList /> : <MyDonationsList />}
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}