import { eq, and, sum, count, desc } from "drizzle-orm";
import { db } from "@/server/db";
import { donation, donationClaim } from "@/server/db/schema";

export const statsService = {

  async getDonorImpact(donorId: string) {
    const [totals] = await db
      .select({
        totalDonations: count(donation.id),
        totalKg: sum(donation.quantityKg),
        totalServings: sum(donation.servings),
      })
      .from(donation)
      .where(and(eq(donation.donorId, donorId), eq(donation.status, "fulfilled")));

    return {
      totalDonations: Number(totals?.totalDonations ?? 0),
      totalKg: Number(totals?.totalKg ?? 0),
      totalServings: Number(totals?.totalServings ?? 0),
    };
  },

  async getLeaderboard(limit = 10) {
    const rows = await db
      .select({
        donorId: donation.donorId,
        totalDonations: count(donation.id),
        totalKg: sum(donation.quantityKg),
      })
      .from(donation)
      .where(eq(donation.status, "fulfilled"))
      .groupBy(donation.donorId)
      .orderBy(desc(sum(donation.quantityKg)))
      .limit(limit);

    return rows.map((r, i) => ({
      rank: i + 1,
      donorId: r.donorId,
      totalDonations: Number(r.totalDonations),
      totalKg: Number(r.totalKg),
    }));
  },

  async getPlatformStats() {
    const [donationStats] = await db
      .select({
        totalFulfilled: count(donation.id),
        totalKg: sum(donation.quantityKg),
        totalServings: sum(donation.servings),
      })
      .from(donation)
      .where(eq(donation.status, "fulfilled"));

    const [claimStats] = await db
      .select({ totalClaims: count(donationClaim.id) })
      .from(donationClaim)
      .where(eq(donationClaim.status, "picked_up"));

    return {
      totalFulfilledDonations: Number(donationStats?.totalFulfilled ?? 0),
      totalKgDistributed: Number(donationStats?.totalKg ?? 0),
      totalServingsProvided: Number(donationStats?.totalServings ?? 0),
      totalSuccessfulClaims: Number(claimStats?.totalClaims ?? 0),
    };
  },
};