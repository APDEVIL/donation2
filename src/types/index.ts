import type { RouterOutputs } from "@/trpc/react";

// ── Router output types ───────────────────────────────────────────────────────

export type DonationListItem =
  RouterOutputs["donation"]["list"][number];

export type DonationDetail =
  NonNullable<RouterOutputs["donation"]["getById"]>;

export type DonationWithImages =
  RouterOutputs["donation"]["myDonations"][number];

export type DistributionEvent =
  NonNullable<RouterOutputs["distribution"]["getEvent"]>;

export type DistributionEventListItem =
  RouterOutputs["distribution"]["listEvents"][number];

export type ClaimWithEvent =
  RouterOutputs["distribution"]["myClaims"][number];

export type AchievementListItem =
  RouterOutputs["achievement"]["list"][number];

export type AchievementDetail =
  NonNullable<RouterOutputs["achievement"]["getById"]>;

export type UserProfile =
  NonNullable<RouterOutputs["user"]["me"]>;

export type DonorImpact =
  RouterOutputs["user"]["myImpact"];

export type LeaderboardEntry =
  RouterOutputs["user"]["leaderboard"][number];

export type PlatformStats =
  RouterOutputs["user"]["platformStats"];

export type NotificationItem =
  RouterOutputs["notification"]["list"][number];

// ── Shared UI types ───────────────────────────────────────────────────────────

export type UploadedImage = {
  url:       string;
  key:       string;
  isPrimary: boolean;
};

export type SelectOption = {
  value: string;
  label: string;
};

export type PaginationParams = {
  limit:  number;
  offset: number;
};