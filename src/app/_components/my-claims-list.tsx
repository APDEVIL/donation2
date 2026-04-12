"use client";

import Link from "next/link";
import Image from "next/image";
import { api } from "@/trpc/react";
import { ClaimCard } from "@/components/distribution/claim-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatScheduled } from "@/lib/utils";
import { Calendar, MapPin } from "lucide-react";

export function MyClaimsList() {
  const { data: claims = [], isLoading } = api.distribution.myClaims.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (claims.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">📋</span>
        <p className="text-sm">No claims yet</p>
        <Button asChild size="sm" variant="outline">
          <Link href="/events">Browse events</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {claims.map((claim) => {
        const event        = claim.event;
        const donation     = event?.donation;
        const primaryImage = donation?.images?.find((i) => i.isPrimary) ?? donation?.images?.[0];

        return (
          <div key={claim.id} className="rounded-xl border bg-card overflow-hidden">
            {/* Event header */}
            <div className="flex items-center gap-4 border-b bg-muted/30 p-4">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                {primaryImage ? (
                  <Image src={primaryImage.url} alt={event?.title ?? ""} fill
                    className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xl">📦</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/events/${event?.id}`}
                  className="truncate font-medium hover:text-primary transition-colors">
                  {event?.title}
                </Link>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-0.5">
                  {event?.scheduledAt && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatScheduled(event.scheduledAt)}
                    </span>
                  )}
                  {event?.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {event.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Claim details */}
            <div className="p-4">
              <ClaimCard claim={claim as any} />
            </div>
          </div>
        );
      })}
    </div>
  );
}