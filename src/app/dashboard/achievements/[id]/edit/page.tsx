import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { achievement } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { EditAchievementForm } from "@/app/_components/edit-achievement-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props { params: { id: string } }

export const metadata: Metadata = { title: "Edit Achievement" };

export default async function EditAchievementPage({ params }: Props) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const existing = await db.query.achievement.findFirst({
    where: eq(achievement.id, params.id),
    with:  { images: true },
  });

  if (!existing)                              notFound();
  if (existing.ownerId !== session.user.id)   redirect("/dashboard/achievements");

  return (
    <PageWrapper narrow>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href="/dashboard/achievements">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Edit achievement</h1>
        </div>
        <EditAchievementForm achievement={existing as any} />
      </div>
    </PageWrapper>
  );
}