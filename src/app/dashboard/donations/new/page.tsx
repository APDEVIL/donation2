import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { userProfile } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { DonationForm } from "@/components/donation/donation-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = { title: "New Donation" };

export default async function NewDonationPage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const profile = await db.query.userProfile.findFirst({
    where: eq(userProfile.userId, session.user.id),
  });

  if (profile?.role === "owner") redirect("/dashboard/donations");

  return (
    <PageWrapper narrow>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href="/dashboard/donations">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to donations
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Post a donation</h1>
          <p className="text-muted-foreground">
            Fill in the details about the food you want to donate
          </p>
        </div>
        <DonationForm />
      </div>
    </PageWrapper>
  );
}