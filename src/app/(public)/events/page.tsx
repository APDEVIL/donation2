import { Suspense } from "react";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { EventsList } from "@/app/_components/event-list";
import { EventFilters } from "@/app/_components/event-filters";

export const metadata: Metadata = { title: "Distribution Events" };

export default async function EventsPage({
  searchParams,
}: {
  searchParams: { city?: string };
}) {
  await api.distribution.listEvents.prefetch({
    city:   searchParams.city,
    limit:  20,
    offset: 0,
  });

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Distribution events</h1>
            <p className="mt-1 text-muted-foreground">
              Find events near you and claim your spot
            </p>
          </div>
          <Suspense>
            <EventFilters />
          </Suspense>
          <EventsList city={searchParams.city} />
        </div>
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}