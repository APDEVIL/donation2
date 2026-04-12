import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EventForm } from "@/components/distribution/event-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { HydrateClient, api } from "@/trpc/server";

export const metadata: Metadata = { title: "New Event" };

export default async function NewEventPage() {
  await api.donation.myDonations.prefetch({ limit: 50, offset: 0 });

  return (
    <HydrateClient>
      <PageWrapper narrow>
        <div className="space-y-6">
          <div>
            <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
              <Link href="/dashboard/events">
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back to events
              </Link>
            </Button>
            <h1 className="text-2xl font-bold tracking-tight">Create distribution event</h1>
            <p className="text-muted-foreground">
              Schedule an event to distribute an accepted donation
            </p>
          </div>
          <EventForm />
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}