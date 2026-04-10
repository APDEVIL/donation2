import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";
import { eq } from "drizzle-orm";
import { userProfile } from "@/server/db/schema";
import { statsService } from "@/server/services/stats.service";
import { buildDonorImpact, buildLeaderboard, buildPlatformSummary } from "@/server/lib/utils/stats-calc";
import {
  updateProfileSchema,
  leaderboardSchema,
  getUserStatsSchema,
} from "@/server/lib/validations";
import { TRPCError } from "@trpc/server";

export const userRouter = createTRPCRouter({

  // ── public ──────────────────────────────────────────────────────────────────

  getPublicProfile: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const profile = await ctx.db.query.userProfile.findFirst({
        where: eq(userProfile.userId, input.userId),
        with:  { user: true },
      });
      if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
      return profile;
    }),

  getDonorStats: publicProcedure
    .input(getUserStatsSchema)
    .query(async ({ ctx, input }) => {
      const raw    = await statsService.getDonorImpact(input.userId);
      return buildDonorImpact(raw);
    }),

  leaderboard: publicProcedure
    .input(leaderboardSchema)
    .query(async ({ ctx, input }) => {
      const rows = await statsService.getLeaderboard(input.limit);
      return buildLeaderboard(rows);
    }),

  platformStats: publicProcedure.query(async ({ ctx }) => {
    const raw = await statsService.getPlatformStats();
    return buildPlatformSummary(raw);
  }),

  // ── protected ────────────────────────────────────────────────────────────────

  me: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.query.userProfile.findFirst({
      where: eq(userProfile.userId, ctx.session.user.id),
      with:  { user: true },
    });
    if (!profile) throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
    return profile;
  }),

  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.userProfile.findFirst({
        where: eq(userProfile.userId, ctx.session.user.id),
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });

      const [updated] = await ctx.db
        .update(userProfile)
        .set({ ...input, updatedAt: new Date() })
        .where(eq(userProfile.userId, ctx.session.user.id))
        .returning();

      return updated;
    }),

  myImpact: protectedProcedure.query(async ({ ctx }) => {
    const raw = await statsService.getDonorImpact(ctx.session.user.id);
    return buildDonorImpact(raw);
  }),
});