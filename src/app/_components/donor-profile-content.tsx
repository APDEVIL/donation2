"use client";

import { notFound } from "next/navigation";
import { api } from "@/trpc/react";
import { PublicProfile } from "@/components/user/public-profile";
import { Skeleton } from "@/components/ui/skeleton";

export function DonorProfileContent({ userId }: { userId: string }) {
  const { data: profile, isLoading } = api.user.getPublicProfile.useQuery({ userId });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="h-44 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) return notFound();

  return <PublicProfile profile={profile} userId={userId} />;
}