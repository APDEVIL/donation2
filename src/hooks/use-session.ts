"use client";

import { authClient } from "@/lib/auth-client";
import { api } from "@/trpc/react";

export function useSession() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();
  const { data: profile, isLoading: profileLoading } = api.auth.getSession.useQuery(
    undefined,
    { enabled: !!session?.user },
  );

  return {
    user:           session?.user ?? null,
    profile:        profile?.profile ?? null,
    role:           profile?.profile?.role ?? null,
    isLoading:      sessionLoading || profileLoading,
    isAuthenticated: !!session?.user,
  };
}