import type { Metadata } from "next";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { AchievementForm } from "@/components/achievement/achievement-form";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = { title: "New Achievement" };

export default function NewAchievementPage() {
  return (
    <PageWrapper narrow>
      <div className="space-y-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href="/dashboard/achievements">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back to achievements
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Post an achievement</h1>
          <p className="text-muted-foreground">
            Share your distribution story and inspire others
          </p>
        </div>
        <AchievementForm />
      </div>
    </PageWrapper>
  );
}