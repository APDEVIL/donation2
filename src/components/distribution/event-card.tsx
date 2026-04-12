"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Calendar, Users, Package } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatKg, formatScheduled, truncate } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { cn } from "@/lib/utils";
import type { DistributionEventListItem } from "@/types";

interface EventCardProps {
  event:     DistributionEventListItem;
  className?: string;
}

export function EventCard({ event, className }: EventCardProps) {
  const donation     = event.donation;
  const primaryImage = donation?.images?.find((i) => i.isPrimary) ?? donation?.images?.[0];
  const isPast       = new Date(event.scheduledAt) < new Date();

  return (
    <Link href={`/events/${event.id}`}>
      <Card className={cn(
        "group overflow-hidden transition-shadow hover:shadow-md",
        !event.isActive && "opacity-60",
        className,
      )}>
        {/* Image from linked donation */}
        <div className="relative h-40 w-full overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">📦</div>
          )}
          <div className="absolute left-2 top-2 flex gap-1.5">
            {!event.isActive && (
              <Badge variant="secondary">Closed</Badge>
            )}
            {event.isActive && isPast && (
              <Badge variant="outline" className="bg-background/80">Past</Badge>
            )}
            {event.isActive && !isPast && (
              <Badge className="bg-green-600 hover:bg-green-600 text-white">Active</Badge>
            )}
          </div>
        </div>

        <CardContent className="p-4">
          <h3 className="mb-1 line-clamp-1 font-semibold group-hover:text-primary">
            {event.title}
          </h3>
          {event.description && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
              {truncate(event.description, 90)}
            </p>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              {formatScheduled(event.scheduledAt)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {event.location}, {event.city}
            </div>
            {donation && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Package className="h-3.5 w-3.5 shrink-0" />
                {formatKg(donation.quantityKg)} · {CATEGORY_LABELS[donation.category]}
              </div>
            )}
            {event.maxClaims && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Users className="h-3.5 w-3.5 shrink-0" />
                Max {event.maxClaims} claims
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="border-t px-4 py-3">
          <span className="text-xs text-muted-foreground">
            by {event.owner?.name ?? "Distribution centre"}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}