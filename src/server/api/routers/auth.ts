import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";
import { eq } from "drizzle-orm";
import { userProfile } from "@/server/db/schema";
import { setRoleSchema } from "@/server/lib/validations";

export const authRouter = createTRPCRouter({

  // get current session + profile
  getSession: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.session?.user) return null;

    const profile = await ctx.db.query.userProfile.findFirst({
      where: eq(userProfile.userId, ctx.session.user.id),
    });

    return {
      user: ctx.session.user,
      profile: profile ?? null,
    };
  }),

  // called after first sign-in to create profile row
  ensureProfile: protectedProcedure.mutation(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const existing = await ctx.db.query.userProfile.findFirst({
      where: eq(userProfile.userId, userId),
    });

    if (existing) return existing;

    const [profile] = await ctx.db
      .insert(userProfile)
      .values({ userId })
      .returning();

    return profile;
  }),

  // donor sets their role (donor | owner) on onboarding
  setRole: protectedProcedure
    .input(setRoleSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const [updated] = await ctx.db
        .update(userProfile)
        .set({ role: input.role, updatedAt: new Date() })
        .where(eq(userProfile.userId, userId))
        .returning();

      return updated;
    }),

  // used by middleware / layout to get role quickly
  getRole: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.query.userProfile.findFirst({
      where: eq(userProfile.userId, ctx.session.user.id),
    });
    return profile?.role ?? null;
  }),
});