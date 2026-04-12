"use client";

import { notFound } from "next/navigation";
import { api } from "@/trpc/react";
import { EventDetailView } from "@/components/distribution/event-detail";
import { Skeleton } from "@/components/ui/skeleton";

export function EventDetailContent({ id }: { id: string }) {
  const { data: event, isLoading } = api.distribution.getEvent.useQuery({ id });

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!event) return notFound();

  return <EventDetailView event={event} />;
}