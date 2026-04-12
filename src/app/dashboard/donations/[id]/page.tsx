import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { DonationDashboardDetail } from "@/app/_components/donation-dashboard-detail";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const d = await api.donation.getById({ id: params.id });
    return { title: d.title };
  } catch {
    return { title: "Donation detail" };
  }
}

export default async function DonationDashboardDetailPage({ params }: Props) {
  try {
    await api.donation.getById.prefetch({ id: params.id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <PageWrapper>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-6">
          <Link href="/dashboard/donations">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to donations
          </Link>
        </Button>
        <DonationDashboardDetail id={params.id} />
      </PageWrapper>
    </HydrateClient>
  );
}