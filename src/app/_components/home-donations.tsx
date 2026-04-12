"use client";

import { api } from "@/trpc/react";
import { DonationsGrid } from "@/components/donation/donations-grid";

export function HomeDonations() {
  const { data: donations = [], isLoading } = api.donation.gallery.useQuery({
    limit: 8,
    offset: 0,
  });

  return (
    <DonationsGrid
      donations={donations as any}
      isLoading={isLoading}
      emptyText="No donations yet — be the first to donate!"
    />
  );
}