import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AchievementContent } from "./_component/achievement-content";

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const a = await api.achievement.getById({ id: params.id });
    return { title: a.title };
  } catch {
    return { title: "Achievement" };
  }
}

export default async function AchievementDetailPage({ params }: Props) {
  try {
    await api.achievement.getById.prefetch({ id: params.id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper narrow>
        <AchievementContent id={params.id} />
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}