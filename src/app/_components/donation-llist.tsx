"use client";

import { api } from "@/trpc/react";
import { DonationsGrid } from "@/components/donation/donations-grid";

interface DonationsListProps {
  city?:     string;
  category?: string;
}

export function DonationsList({ city, category }: DonationsListProps) {
  const { data: donations = [], isLoading } = api.donation.list.useQuery({
    city,
    category: category as any,
    limit:    20,
    offset:   0,
  });

  return (
    <DonationsGrid
      donations={donations}
      isLoading={isLoading}
      emptyText="No donations found. Try adjusting your filters."
    />
  );
}