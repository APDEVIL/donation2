import type { donationStatusEnum, foodCategoryEnum } from "@/server/db/schema";

export type DonationStatus = typeof donationStatusEnum.enumValues[number];
export type FoodCategory = typeof foodCategoryEnum.enumValues[number];

// ─── State Machine ────────────────────────────────────────────────────────────

export const VALID_TRANSITIONS: Record<DonationStatus, DonationStatus[]> = {
  pending:    ["accepted", "cancelled", "expired"],
  accepted:   ["in_transit", "cancelled"],
  in_transit: ["fulfilled", "cancelled"],
  fulfilled:  [],
  expired:    [],
  cancelled:  [],
};

export const TERMINAL_STATES: DonationStatus[] = ["fulfilled", "expired", "cancelled"];

export const STATUS_LABELS: Record<DonationStatus, string> = {
  pending:    "Pending Pickup",
  accepted:   "Accepted",
  in_transit: "In Transit",
  fulfilled:  "Fulfilled",
  expired:    "Expired",
  cancelled:  "Cancelled",
};

export const STATUS_COLORS: Record<DonationStatus, string> = {
  pending:    "yellow",
  accepted:   "blue",
  in_transit: "orange",
  fulfilled:  "green",
  expired:    "gray",
  cancelled:  "red",
};

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  cooked_meal:       "Cooked Meal",
  raw_ingredients:   "Raw Ingredients",
  packaged_food:     "Packaged Food",
  beverages:         "Beverages",
  dairy:             "Dairy",
  bakery:            "Bakery",
  fruits_vegetables: "Fruits & Vegetables",
  other:             "Other",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function canTransition(from: DonationStatus, to: DonationStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isTerminal(status: DonationStatus): boolean {
  return TERMINAL_STATES.includes(status);
}

export function isActive(status: DonationStatus): boolean {
  return !isTerminal(status);
}

export function getNextStates(current: DonationStatus): DonationStatus[] {
  return VALID_TRANSITIONS[current] ?? [];
}

export function getStatusLabel(status: DonationStatus): string {
  return STATUS_LABELS[status] ?? status;
}

export function getCategoryLabel(category: FoodCategory): string {
  return CATEGORY_LABELS[category] ?? category;
}

// ─── Status transition audit message ──────────────────────────────────────────

export function buildTransitionReason(
  from: DonationStatus,
  to: DonationStatus,
  actorRole: "donor" | "owner" | "system",
): string {
  const actor = actorRole === "system" ? "System" : actorRole === "owner" ? "Owner" : "Donor";

  const messages: Partial<Record<`${DonationStatus}->${DonationStatus}`, string>> = {
    "pending->accepted":   `${actor} accepted the donation`,
    "pending->cancelled":  `${actor} cancelled the donation`,
    "pending->expired":    `${actor} marked as expired`,
    "accepted->in_transit":`${actor} marked as in transit`,
    "accepted->cancelled": `${actor} cancelled the donation`,
    "in_transit->fulfilled":`${actor} confirmed fulfillment`,
    "in_transit->cancelled":`${actor} cancelled while in transit`,
  };

  return messages[`${from}->${to}`] ?? `${actor} transitioned from ${from} to ${to}`;
}