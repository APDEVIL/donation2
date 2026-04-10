import { differenceInHours, differenceInDays, isPast, isFuture, addHours } from "date-fns";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExpiryStatus =
  | "fresh"          // > 48h remaining
  | "expiring_soon"  // 0–48h remaining
  | "expired";       // past expiry date

export type ExpiryMeta = {
  status: ExpiryStatus;
  hoursRemaining: number | null;
  daysRemaining: number | null;
  label: string;
  isUrgent: boolean;
};

// ─── Core check ───────────────────────────────────────────────────────────────

export function getExpiryMeta(expiresAt: Date): ExpiryMeta {
  if (isPast(expiresAt)) {
    return {
      status: "expired",
      hoursRemaining: null,
      daysRemaining: null,
      label: "Expired",
      isUrgent: false,
    };
  }

  const hoursRemaining = differenceInHours(expiresAt, new Date());
  const daysRemaining  = differenceInDays(expiresAt, new Date());

  if (hoursRemaining <= 48) {
    return {
      status: "expiring_soon",
      hoursRemaining,
      daysRemaining,
      label: hoursRemaining < 1 ? "Expires in < 1 hour" : `Expires in ${hoursRemaining}h`,
      isUrgent: hoursRemaining <= 6,
    };
  }

  return {
    status: "fresh",
    hoursRemaining,
    daysRemaining,
    label: `Expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}`,
    isUrgent: false,
  };
}

export function isExpired(expiresAt: Date): boolean {
  return isPast(expiresAt);
}

export function isExpiringSoon(expiresAt: Date, withinHours = 48): boolean {
  if (isPast(expiresAt)) return false;
  return differenceInHours(expiresAt, new Date()) <= withinHours;
}

export function isStillValid(expiresAt: Date): boolean {
  return isFuture(expiresAt);
}

// ─── Batch filter helpers ─────────────────────────────────────────────────────

export function filterExpired<T extends { expiresAt: Date }>(items: T[]): T[] {
  return items.filter((i) => isPast(i.expiresAt));
}

export function filterExpiringSoon<T extends { expiresAt: Date }>(
  items: T[],
  withinHours = 48,
): T[] {
  return items.filter((i) => isExpiringSoon(i.expiresAt, withinHours));
}

export function filterActive<T extends { expiresAt: Date }>(items: T[]): T[] {
  return items.filter((i) => isFuture(i.expiresAt));
}

// ─── Suggested pickup window ──────────────────────────────────────────────────

export function getSuggestedPickupWindow(
  expiresAt: Date,
  isPerishable: boolean,
): { from: Date; to: Date } | null {
  if (isPast(expiresAt)) return null;

  // for perishables suggest pickup 6h before expiry
  // for non-perishables suggest pickup 24h before expiry
  const bufferHours = isPerishable ? 6 : 24;
  const suggestedTo = addHours(expiresAt, -bufferHours);

  if (isPast(suggestedTo)) {
    // already inside buffer window — pickup ASAP
    return { from: new Date(), to: expiresAt };
  }

  return { from: new Date(), to: suggestedTo };
}