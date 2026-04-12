import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { MyEventsList } from "@/app/_components/my-events-list";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CalendarRange } from "lucide-react";

export const metadata: Metadata = { title: "My Events" };

export default async function MyEventsPage() {
  await api.distribution.myEvents.prefetch();

  return (
    <HydrateClient>
      <PageWrapper>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">My events</h1>
              <p className="text-muted-foreground">
                Manage your distribution events and claims
              </p>
            </div>
            <Button asChild>
              <Link href="/dashboard/events/new">
                <CalendarRange className="mr-2 h-4 w-4" />
                New event
              </Link>
            </Button>
          </div>
          <MyEventsList />
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}