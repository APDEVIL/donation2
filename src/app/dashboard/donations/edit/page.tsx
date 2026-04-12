import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { donation } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EditDonationForm } from "@/app/_components/edit-donation-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props { params: { id: string } }

export const metadata: Metadata = { title: "Edit Donation" };

export default async function EditDonationPage({ params }: Props) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const existing = await db.query.donation.findFirst({
    where: eq(donation.id, params.id),
    with:  { images: true },
  });

  if (!existing)                               notFound();
  if (existing.donorId !== session.user.id)    redirect("/dashboard/donations");
  if (existing.status  !== "pending")          redirect(`/dashboard/donations/${params.id}`);

  return (
    <PageWrapper narrow>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href={`/dashboard/donations/${params.id}`}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Edit donation</h1>
          <p className="text-muted-foreground">Update your donation details</p>
        </div>
        <EditDonationForm donation={existing as any} />
      </div>
    </PageWrapper>
  );
}