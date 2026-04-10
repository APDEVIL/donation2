export const APP_NAME = "FoodShare";
export const APP_DESCRIPTION = "Connecting food donors with those who need it most";

// ── Cities (extend as needed) ────────────────────────────────────────────────
export const CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Surat",
] as const;

export type City = (typeof CITIES)[number];

// ── Food category options (for select dropdowns) ─────────────────────────────
export const FOOD_CATEGORY_OPTIONS = [
  { value: "cooked_meal",       label: "Cooked Meal"       },
  { value: "raw_ingredients",   label: "Raw Ingredients"   },
  { value: "packaged_food",     label: "Packaged Food"     },
  { value: "beverages",         label: "Beverages"         },
  { value: "dairy",             label: "Dairy"             },
  { value: "bakery",            label: "Bakery"            },
  { value: "fruits_vegetables", label: "Fruits & Vegetables"},
  { value: "other",             label: "Other"             },
] as const;

// ── Donation status options ───────────────────────────────────────────────────
export const DONATION_STATUS_OPTIONS = [
  { value: "pending",    label: "Pending"    },
  { value: "accepted",   label: "Accepted"   },
  { value: "in_transit", label: "In Transit" },
  { value: "fulfilled",  label: "Fulfilled"  },
  { value: "expired",    label: "Expired"    },
  { value: "cancelled",  label: "Cancelled"  },
] as const;

// ── Donor badge config ────────────────────────────────────────────────────────
export const DONOR_BADGES = [
  { badge: "newcomer",    label: "Newcomer",    color: "gray",   minScore: 0    },
  { badge: "contributor", label: "Contributor", color: "blue",   minScore: 50   },
  { badge: "champion",    label: "Champion",    color: "green",  minScore: 300  },
  { badge: "hero",        label: "Hero",        color: "orange", minScore: 1000 },
  { badge: "legend",      label: "Legend",      color: "purple", minScore: 5000 },
] as const;

// ── Pagination ────────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_LIMIT = 20;
export const GALLERY_PAGE_LIMIT = 12;
export const LEADERBOARD_LIMIT  = 10;

// ── Expiry warning threshold ──────────────────────────────────────────────────
export const EXPIRY_WARNING_HOURS = 48;

// ── Upload limits ─────────────────────────────────────────────────────────────
export const MAX_DONATION_IMAGES   = 5;
export const MAX_ACHIEVEMENT_IMAGES = 10;