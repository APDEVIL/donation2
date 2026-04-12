"use client";

import { MapPin, Calendar, Building2, HeartHandshake } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DonorBadgeChip } from "./donor-badge";
import { DonorImpactCard } from "./donor-impact-card";
import { DonationsGrid } from "@/components/donation/donations-grid";
import { Separator } from "@/components/ui/separator";
import { formatDateShort, initials } from "@/lib/utils";
import { api } from "@/trpc/react";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserProfile, DonorImpact } from "@/types";

interface PublicProfileProps {
  profile: UserProfile;
  userId:  string;
}

export function PublicProfile({ profile, userId }: PublicProfileProps) {
  const { data: impact, isLoading: impactLoading } = api.user.getDonorStats.useQuery(
    { userId },
  );

  const { data: donations = [], isLoading: donationsLoading } =
    api.donation.myDonations.useQuery(
      { limit: 12, offset: 0 },
    );

  const fulfilledDonations = donations.filter((d) => d.status === "fulfilled");

  return (
    <div className="space-y-8">
      {/* Profile header */}
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <Avatar className="h-24 w-24 shrink-0 border-2 border-border shadow">
          <AvatarImage src={profile.avatarUrl ?? ""} alt={profile.user?.name ?? ""} />
          <AvatarFallback className="text-2xl font-semibold">
            {initials(profile.user?.name ?? "?")}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-2xl font-bold">{profile.user?.name}</h1>
            {impact && <DonorBadgeChip badge={impact.badge} />}
          </div>

          <div className="flex flex-wrap justify-center gap-3 sm:justify-start text-sm text-muted-foreground">
            {profile.role && (
              <span className="flex items-center gap-1.5">
                {profile.role === "owner"
                  ? <Building2 className="h-4 w-4" />
                  : <HeartHandshake className="h-4 w-4" />
                }
                {profile.role === "owner" ? "Distribution Owner" : "Food Donor"}
              </span>
            )}
            {profile.city && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {profile.city}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Joined {formatDateShort(profile.createdAt)}
            </span>
          </div>

          {profile.bio && (
            <p className="text-sm text-muted-foreground max-w-xl">{profile.bio}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Impact card */}
      {impactLoading ? (
        <Skeleton className="h-44 w-full rounded-xl" />
      ) : impact ? (
        <DonorImpactCard impact={impact} />
      ) : null}

      {/* Fulfilled donations */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">
          Fulfilled donations
          {fulfilledDonations.length > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({fulfilledDonations.length})
            </span>
          )}
        </h2>
        <DonationsGrid
          donations={fulfilledDonations as any}
          isLoading={donationsLoading}
          emptyText="No fulfilled donations yet"
        />
      </div>
    </div>
  );
}