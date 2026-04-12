"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Weight, Clock, Users } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DonationStatusBadge } from "./donation-status-badge";
import { formatKg, formatRelative, truncate } from "@/lib/utils";
import { getExpiryMeta } from "@/server/lib/utils/expirty-check";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { cn } from "@/lib/utils";
import type { DonationListItem } from "@/types";

interface DonationCardProps {
  donation:  DonationListItem;
  className?: string;
}

export function DonationCard({ donation, className }: DonationCardProps) {
  const primaryImage = donation.images?.find((i) => i.isPrimary) ?? donation.images?.[0];
  const expiry       = getExpiryMeta(new Date(donation.expiresAt));

  return (
    <Link href={`/donations/${donation.id}`}>
      <Card className={cn("group overflow-hidden transition-shadow hover:shadow-md", className)}>
        {/* Image */}
        <div className="relative h-48 w-full overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={donation.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl">🍱</div>
          )}
          <div className="absolute left-2 top-2">
            <DonationStatusBadge status={donation.status} />
          </div>
          {expiry.isUrgent && (
            <div className="absolute right-2 top-2 rounded-md bg-red-600 px-2 py-0.5 text-xs font-medium text-white">
              Urgent
            </div>
          )}
        </div>

        <CardContent className="p-4">
          <h3 className="mb-1 line-clamp-1 font-semibold group-hover:text-primary">
            {donation.title}
          </h3>

          {donation.description && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
              {truncate(donation.description, 100)}
            </p>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Weight className="h-3.5 w-3.5 shrink-0" />
              {formatKg(donation.quantityKg)}
              {donation.servings && ` · ~${donation.servings} servings`}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {donation.pickupCity}
            </div>
            <div className={cn(
              "flex items-center gap-1.5 text-xs",
              expiry.isUrgent ? "text-red-600 font-medium" : "text-muted-foreground",
            )}>
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {expiry.label}
            </div>
          </div>
        </CardContent>

        <CardFooter className="border-t px-4 py-3">
          <div className="flex w-full items-center justify-between">
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {CATEGORY_LABELS[donation.category]}
            </span>
            {donation.donor && (
              <span className="text-xs text-muted-foreground">
                by {donation.donor.name ?? "Anonymous"}
              </span>
            )}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}