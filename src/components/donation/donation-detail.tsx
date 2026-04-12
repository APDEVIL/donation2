"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MapPin, Weight, Clock, Package, User, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DonationStatusBadge } from "./donation-status-badge";
import { DonationStatusLog } from "./donation-status-log";
import { formatKg, formatDate, formatRelative } from "@/lib/utils";
import { getExpiryMeta } from "@/server/lib/utils/expirty-check";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { cn } from "@/lib/utils";
import type { DonationDetail } from "@/types";

interface DonationDetailProps {
  donation:       DonationDetail;
  showStatusLog?: boolean;
  actionSlot?:    React.ReactNode;  // inject accept/transit/fulfill buttons per role
}

export function DonationDetailView({
  donation,
  showStatusLog = false,
  actionSlot,
}: DonationDetailProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const images  = donation.images ?? [];
  const expiry  = getExpiryMeta(new Date(donation.expiresAt));
  const hasMany = images.length > 1;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Image gallery */}
      <div className="space-y-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
          {images.length > 0 ? (
            <>
              <Image
                src={images[activeIdx]!.url}
                alt={donation.title}
                fill
                className="object-cover"
                priority
              />
              {hasMany && (
                <>
                  <button
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                    disabled={activeIdx === 0}
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white disabled:opacity-30 hover:bg-black/70"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setActiveIdx((i) => Math.min(images.length - 1, i + 1))}
                    disabled={activeIdx === images.length - 1}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white disabled:opacity-30 hover:bg-black/70"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">🍱</div>
          )}
        </div>

        {/* Thumbnails */}
        {hasMany && (
          <div className="flex gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setActiveIdx(i)}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                  i === activeIdx ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image src={img.url} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="space-y-5">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <DonationStatusBadge status={donation.status} />
            <Badge variant="secondary">{CATEGORY_LABELS[donation.category]}</Badge>
            {donation.isPerishable && (
              <Badge variant="outline" className="text-orange-600 border-orange-200">Perishable</Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold">{donation.title}</h1>
          {donation.description && (
            <p className="mt-2 text-muted-foreground">{donation.description}</p>
          )}
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-muted/50 p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <Weight className="h-3.5 w-3.5" /> Quantity
            </div>
            <p className="font-semibold">{formatKg(donation.quantityKg)}</p>
            {donation.servings && (
              <p className="text-xs text-muted-foreground">~{donation.servings} servings</p>
            )}
          </div>

          <div className={cn(
            "rounded-lg p-3",
            expiry.isUrgent ? "bg-red-50 border border-red-200" : "bg-muted/50",
          )}>
            <div className={cn(
              "flex items-center gap-1.5 text-xs mb-1",
              expiry.isUrgent ? "text-red-600" : "text-muted-foreground",
            )}>
              <Clock className="h-3.5 w-3.5" /> Expires
            </div>
            <p className={cn("font-semibold", expiry.isUrgent && "text-red-700")}>
              {expiry.label}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(donation.expiresAt)}
            </p>
          </div>
        </div>

        {/* Pickup info */}
        <div className="space-y-2">
          <p className="text-sm font-medium">Pickup location</p>
          <div className="flex items-start gap-2 rounded-lg border p-3 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <div>
              <p>{donation.pickupAddress}</p>
              <p className="text-muted-foreground">{donation.pickupCity}</p>
            </div>
          </div>
        </div>

        {/* Notes */}
        {donation.notes && (
          <div className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
            <p className="mb-1 font-medium text-foreground">Notes</p>
            {donation.notes}
          </div>
        )}

        {/* Donor */}
        {donation.donor && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-medium">
              {donation.donor.name?.[0]?.toUpperCase() ?? "?"}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{donation.donor.name ?? "Anonymous"}</p>
              <p className="text-xs text-muted-foreground">
                Posted {formatRelative(donation.createdAt)}
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href={`/donors/${donation.donorId}`}>
                <User className="mr-1.5 h-3.5 w-3.5" />
                View profile
              </Link>
            </Button>
          </div>
        )}

        {/* Action slot */}
        {actionSlot && <div>{actionSlot}</div>}

        {/* Status log */}
        {showStatusLog && donation.statusLogs && donation.statusLogs.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="mb-3 text-sm font-medium">Status history</p>
              <DonationStatusLog logs={donation.statusLogs as any} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}