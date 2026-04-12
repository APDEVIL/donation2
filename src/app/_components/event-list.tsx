"use client";

import { api } from "@/trpc/react";
import { EventCard } from "@/components/distribution/event-card";
import { Skeleton } from "@/components/ui/skeleton";

export function EventsList({ city }: { city?: string }) {
  const { data: events = [], isLoading } = api.distribution.listEvents.useQuery({
    city, limit: 20, offset: 0,
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-72 rounded-xl" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">📦</span>
        <p className="text-sm">No events found</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}