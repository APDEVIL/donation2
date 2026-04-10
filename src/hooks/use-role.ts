"use client";

import { useSession } from "./use-session";

export function useRole() {
  const { role, isLoading, isAuthenticated } = useSession();

  return {
    role,
    isLoading,
    isAuthenticated,
    isDonor:      role === "donor",
    isOwner:      role === "owner",
    hasRole:      (r: "donor" | "owner") => role === r,
    isOnboarding: isAuthenticated && !role,
  };
}