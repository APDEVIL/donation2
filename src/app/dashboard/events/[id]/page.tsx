import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EventDashboardDetail } from "@/app/_components/event-dashboard-detail";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const e = await api.distribution.getEvent({ id });
    return { title: e.title };
  } catch {
    return { title: "Event detail" };
  }
}

export default async function EventDashboardDetailPage({ params }: Props) {
  const { id } = await params;

  try {
    await api.distribution.getEvent.prefetch({ id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <PageWrapper>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-6">
          <Link href="/dashboard/events">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to events
          </Link>
        </Button>
        <EventDashboardDetail id={id} />
      </PageWrapper>
    </HydrateClient>
  );
}