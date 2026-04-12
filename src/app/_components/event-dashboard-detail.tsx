"use client";

import { notFound } from "next/navigation";
import { api } from "@/trpc/react";
import { EventDetailView } from "@/components/distribution/event-detail";
import { Skeleton } from "@/components/ui/skeleton";

export function EventDashboardDetail({ id }: { id: string }) {
  const { data: event, isLoading } = api.distribution.getEvent.useQuery({ id });

  if (isLoading) {
    return (
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-10 w-3/4" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-xl" />
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (!event) return notFound();

  return <EventDetailView event={event} />;
}