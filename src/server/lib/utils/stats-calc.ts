// ─── Types ────────────────────────────────────────────────────────────────────

export type DonorRawStats = {
  totalDonations: number;
  totalKg: number;
  totalServings: number;
};

export type DonorImpact = DonorRawStats & {
  estimatedMeals: number;
  impactScore: number;
  badge: DonorBadge;
};

export type DonorBadge =
  | "newcomer"
  | "contributor"
  | "champion"
  | "hero"
  | "legend";

export type LeaderboardEntry = {
  rank: number;
  donorId: string;
  totalDonations: number;
  totalKg: number;
  impactScore: number;
  badge: DonorBadge;
};

export type PlatformSummary = {
  totalFulfilledDonations: number;
  totalKgDistributed: number;
  totalServingsProvided: number;
  totalSuccessfulClaims: number;
  estimatedMealsProvided: number;
  estimatedPeopleImpacted: number;
};

// ─── Constants ────────────────────────────────────────────────────────────────

/** Average meal weight in kg — used when servings are not provided */
const AVG_MEAL_WEIGHT_KG = 0.35;

/** Score weights */
const SCORE_WEIGHT_KG         = 1;
const SCORE_WEIGHT_DONATIONS  = 10;
const SCORE_WEIGHT_SERVINGS   = 0.5;

const BADGE_THRESHOLDS: { badge: DonorBadge; minScore: number }[] = [
  { badge: "legend",      minScore: 5000 },
  { badge: "hero",        minScore: 1000 },
  { badge: "champion",    minScore: 300  },
  { badge: "contributor", minScore: 50   },
  { badge: "newcomer",    minScore: 0    },
];

// ─── Core calculations ────────────────────────────────────────────────────────

export function estimateMeals(totalKg: number, servings?: number): number {
  if (servings && servings > 0) return servings;
  return Math.round(totalKg / AVG_MEAL_WEIGHT_KG);
}

export function calcImpactScore(stats: DonorRawStats): number {
  return Math.round(
    stats.totalKg       * SCORE_WEIGHT_KG        +
    stats.totalDonations * SCORE_WEIGHT_DONATIONS +
    stats.totalServings  * SCORE_WEIGHT_SERVINGS,
  );
}

export function getDonorBadge(impactScore: number): DonorBadge {
  for (const { badge, minScore } of BADGE_THRESHOLDS) {
    if (impactScore >= minScore) return badge;
  }
  return "newcomer";
}

export function buildDonorImpact(raw: DonorRawStats): DonorImpact {
  const estimatedMeals = estimateMeals(raw.totalKg, raw.totalServings);
  const impactScore    = calcImpactScore(raw);
  const badge          = getDonorBadge(impactScore);

  return {
    ...raw,
    estimatedMeals,
    impactScore,
    badge,
  };
}

export function buildLeaderboard(
  rows: { donorId: string; totalDonations: number; totalKg: number; totalServings?: number }[],
): LeaderboardEntry[] {
  return rows
    .map((row, index) => {
      const raw: DonorRawStats = {
        totalDonations: row.totalDonations,
        totalKg:        row.totalKg,
        totalServings:  row.totalServings ?? 0,
      };
      const impactScore = calcImpactScore(raw);
      const badge       = getDonorBadge(impactScore);

      return {
        rank: index + 1,
        donorId: row.donorId,
        totalDonations: row.totalDonations,
        totalKg: row.totalKg,
        impactScore,
        badge,
      };
    })
    .sort((a, b) => b.impactScore - a.impactScore)
    .map((entry, i) => ({ ...entry, rank: i + 1 }));
}

export function buildPlatformSummary(raw: {
  totalFulfilledDonations: number;
  totalKgDistributed: number;
  totalServingsProvided: number;
  totalSuccessfulClaims: number;
}): PlatformSummary {
  const estimatedMealsProvided  = estimateMeals(raw.totalKgDistributed, raw.totalServingsProvided);
  // rough estimate: avg family of 3 per successful claim
  const estimatedPeopleImpacted = raw.totalSuccessfulClaims * 3;

  return {
    ...raw,
    estimatedMealsProvided,
    estimatedPeopleImpacted,
  };
}

// ─── Formatting helpers ───────────────────────────────────────────────────────

export function formatKg(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${kg.toFixed(1)}kg`;
}

export function formatImpactScore(score: number): string {
  if (score >= 1000) return `${(score / 1000).toFixed(1)}k`;
  return String(score);
}

export const BADGE_LABELS: Record<DonorBadge, string> = {
  newcomer:    "Newcomer",
  contributor: "Contributor",
  champion:    "Champion",
  hero:        "Hero",
  legend:      "Legend",
};

export const BADGE_COLORS: Record<DonorBadge, string> = {
  newcomer:    "gray",
  contributor: "blue",
  champion:    "green",
  hero:        "orange",
  legend:      "purple",
};