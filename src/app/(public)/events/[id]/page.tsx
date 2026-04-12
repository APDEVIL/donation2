import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { EventDetailContent } from "@/app/_components/event-detail-content";

interface Props { params: { id: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const event = await api.distribution.getEvent({ id: params.id });
    return { title: event.title };
  } catch {
    return { title: "Event" };
  }
}

export default async function EventDetailPage({ params }: Props) {
  try {
    await api.distribution.getEvent.prefetch({ id: params.id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <Navbar />
      <PageWrapper>
        <EventDetailContent id={params.id} />
      </PageWrapper>
      <Footer />
    </HydrateClient>
  );
}