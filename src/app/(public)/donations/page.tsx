import { Suspense } from "react";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { DonationFilters } from "@/components/donation/donation-filters";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DonationsList } from "@/app/_components/donation-llist";

export const metadata: Metadata = { title: "Browse Donations" };

export default async function DonationsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; category?: string }>;
}) {
  const { city, category } = await searchParams;

  await api.donation.list.prefetch({
    city,
    category: category as any,
    limit: 20,
    offset: 0,
  });

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Browse donations</h1>
            <p className="mt-1 text-muted-foreground">
              Find food available near you and claim it before it expires
            </p>
          </div>
          <Suspense>
            <DonationFilters />
          </Suspense>
          <DonationsList city={city} category={category} />
        </div>
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}