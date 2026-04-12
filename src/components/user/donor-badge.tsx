import { cn } from "@/lib/utils";
import { DONOR_BADGES } from "@/lib/constants";
import type { DonorBadge } from "@/server/lib/utils/stats-calc";

const BADGE_STYLES: Record<string, string> = {
  newcomer:    "bg-gray-100   text-gray-700   border-gray-200",
  contributor: "bg-blue-100   text-blue-700   border-blue-200",
  champion:    "bg-green-100  text-green-700  border-green-200",
  hero:        "bg-orange-100 text-orange-700 border-orange-200",
  legend:      "bg-purple-100 text-purple-700 border-purple-200",
};

const BADGE_EMOJI: Record<string, string> = {
  newcomer:    "🌱",
  contributor: "⭐",
  champion:    "🏅",
  hero:        "🔥",
  legend:      "👑",
};

interface DonorBadgeChipProps {
  badge:   DonorBadge;
  small?:  boolean;
  large?:  boolean;
}

export function DonorBadgeChip({ badge, small, large }: DonorBadgeChipProps) {
  const label = DONOR_BADGES.find((b) => b.badge === badge)?.label ?? badge;
  const style = BADGE_STYLES[badge] ?? BADGE_STYLES.newcomer;
  const emoji = BADGE_EMOJI[badge] ?? "🌱";

  return (
    <span className={cn(
      "inline-flex items-center gap-1 rounded-full border font-medium",
      small  ? "px-2 py-0.5 text-xs"    : "",
      large  ? "px-3 py-1 text-sm"      : "",
      !small && !large ? "px-2.5 py-0.5 text-xs" : "",
      style,
    )}>
      {emoji} {label}
    </span>
  );
}