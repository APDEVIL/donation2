import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DonationDetailContent } from "@/app/_components/donation-detail-content";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const donation = await api.donation.getById({ id });
    return { title: donation.title };
  } catch {
    return { title: "Donation" };
  }
}

export default async function DonationDetailPage({ params }: Props) {
  const { id } = await params;

  try {
    await api.donation.getById.prefetch({ id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper narrow>
        <DonationDetailContent id={id} />
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}