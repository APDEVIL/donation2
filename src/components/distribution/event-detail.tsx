"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Users, Package, User, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ClaimButton } from "./claim-button";
import { ClaimsManager } from "./cliams-manager";
import { DonationStatusBadge } from "@/components/donation/donation-status-badge";
import { formatKg, formatScheduled, formatRelative } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { useRole } from "@/hooks/use-role";
import type { DistributionEvent } from "@/types";

interface EventDetailProps {
  event: DistributionEvent;
}

export function EventDetailView({ event }: EventDetailProps) {
  const { isOwner } = useRole();
  const donation     = event.donation;
  const primaryImage = donation?.images?.find((i) => i.isPrimary) ?? donation?.images?.[0];
  const isPast       = new Date(event.scheduledAt) < new Date();
  const claims       = event.claims ?? [];
  const claimsCount  = claims.length;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Main content */}
      <div className="space-y-6 lg:col-span-2">

        {/* Header */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {event.isActive && !isPast ? (
              <Badge className="bg-green-600 hover:bg-green-600 text-white">Active</Badge>
            ) : (
              <Badge variant="secondary">Closed</Badge>
            )}
            {isPast && event.isActive && (
              <Badge variant="outline">Event passed</Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold">{event.title}</h1>
          {event.description && (
            <p className="mt-2 text-muted-foreground">{event.description}</p>
          )}
        </div>

        {/* Key info */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" /> Scheduled
            </div>
            <p className="font-medium">{formatScheduled(event.scheduledAt)}</p>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> Location
            </div>
            <p className="font-medium">{event.location}</p>
            <p className="text-sm text-muted-foreground">{event.city}</p>
          </div>

          <div className="rounded-lg border p-4">
            <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="h-3.5 w-3.5" /> Claims
            </div>
            <p className="font-medium">
              {claimsCount}
              {event.maxClaims && ` / ${event.maxClaims}`}
            </p>
            {event.maxClaims && (
              <p className="text-xs text-muted-foreground">
                {event.maxClaims - claimsCount} spots remaining
              </p>
            )}
          </div>

          {donation && (
            <div className="rounded-lg border p-4">
              <div className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Package className="h-3.5 w-3.5" /> Food
              </div>
              <p className="font-medium">{formatKg(donation.quantityKg)}</p>
              <p className="text-sm text-muted-foreground">
                {CATEGORY_LABELS[donation.category]}
              </p>
            </div>
          )}
        </div>

        {/* Linked donation */}
        {donation && (
          <div>
            <p className="mb-3 font-medium">Donation being distributed</p>
            <Link href={`/donations/${donation.id}`}>
              <div className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-muted/50">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {primaryImage ? (
                    <Image src={primaryImage.url} alt={donation.title} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl">🍱</div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{donation.title}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <DonationStatusBadge status={donation.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatKg(donation.quantityKg)}
                    </span>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
              </div>
            </Link>
          </div>
        )}

        {/* Claims management — owner only */}
        {isOwner && (
          <>
            <Separator />
            <div>
              <p className="mb-4 font-medium">Manage claims</p>
              <ClaimsManager event={event} />
            </div>
          </>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        {/* Claim CTA */}
        {!isOwner && (
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="mb-1 font-semibold">Interested?</p>
            <p className="mb-4 text-sm text-muted-foreground">
              Claim your spot at this distribution event.
            </p>
            <ClaimButton
              eventId={event.id}
              eventTitle={event.title}
              maxClaims={event.maxClaims}
              claimsCount={claimsCount}
              isActive={event.isActive}
            />
          </div>
        )}

        {/* Organiser info */}
        {event.owner && (
          <div className="rounded-xl border bg-card p-5">
            <p className="mb-3 text-sm font-medium">Organised by</p>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-medium">
                {event.owner.name?.[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="flex-1">
                <p className="font-medium">{event.owner.name ?? "Organisation"}</p>
                <p className="text-xs text-muted-foreground">
                  {event.owner.profile?.city ?? ""}
                </p>
              </div>
            </div>
            <Button asChild variant="outline" className="mt-3 w-full" size="sm">
              <Link href={`/donors/${event.ownerId}`}>
                <User className="mr-1.5 h-3.5 w-3.5" />
                View profile
              </Link>
            </Button>
          </div>
        )}

        {/* Posted time */}
        <p className="text-center text-xs text-muted-foreground">
          Posted {formatRelative(event.createdAt)}
        </p>
      </div>
    </div>
  );
}