"use client";

import { api } from "@/trpc/react";
import { ProfileForm } from "@/components/user/profile-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/hooks/use-session";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

export function SettingsContent() {
  const { user }          = useSession();
  const { data: profile, isLoading } = api.user.me.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-8">
      {/* Account info (read-only) */}
      <div className="flex items-center gap-4 rounded-xl border bg-card p-5">
        <Avatar className="h-16 w-16 border">
          <AvatarImage src={profile.avatarUrl ?? ""} />
          <AvatarFallback className="text-lg font-semibold">
            {initials(user?.name ?? "?")}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="font-semibold">{user?.name}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <Badge variant="secondary" className="capitalize text-xs">
            {profile.role ?? "No role"}
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Editable profile */}
      <div>
        <h2 className="mb-4 font-semibold">Profile details</h2>
        <ProfileForm profile={profile} />
      </div>
    </div>
  );
}