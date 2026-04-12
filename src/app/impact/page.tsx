import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { ImpactPageContent } from "@/app/_components/impact-page-content";
import { PageWrapper } from "@/components/layout/page-wrapper";

export const metadata: Metadata = { title: "My Impact" };

export default async function ImpactPage() {
  await api.user.myImpact.prefetch();
  await api.donation.myDonations.prefetch({ limit: 100, offset: 0 });

  return (
    <HydrateClient>
      <PageWrapper narrow>
        <ImpactPageContent />
      </PageWrapper>
    </HydrateClient>
  );
}