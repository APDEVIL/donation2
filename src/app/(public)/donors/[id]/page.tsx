import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DonorProfileContent } from "@/app/_components/donor-profile-content";

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const profile = await api.user.getPublicProfile({ userId: params.id });
    return { title: profile.user?.name ?? "Donor profile" };
  } catch {
    return { title: "Donor profile" };
  }
}

export default async function DonorProfilePage({ params }: Props) {
  try {
    await api.user.getPublicProfile.prefetch({ userId: params.id });
    await api.user.getDonorStats.prefetch({ userId: params.id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper narrow>
        <DonorProfileContent userId={params.id} />
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}