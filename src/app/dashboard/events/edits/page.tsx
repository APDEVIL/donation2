import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { distributionEvent } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EditEventForm } from "@/app/_components/edit-event-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props { params: { id: string } }

export const metadata: Metadata = { title: "Edit Event" };

export default async function EditEventPage({ params }: Props) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const existing = await db.query.distributionEvent.findFirst({
    where: eq(distributionEvent.id, params.id),
  });

  if (!existing)                              notFound();
  if (existing.ownerId !== session.user.id)   redirect("/dashboard/events");
  if (!existing.isActive)                     redirect(`/dashboard/events/${params.id}`);

  return (
    <PageWrapper narrow>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href={`/dashboard/events/${params.id}`}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Edit event</h1>
          <p className="text-muted-foreground">Update your distribution event details</p>
        </div>
        <EditEventForm event={existing} />
      </div>
    </PageWrapper>
  );
}