import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";
import { distributionService } from "@/server/services/distribution.service";
import {
  createDistributionEventSchema,
  updateDistributionEventSchema,
  createClaimSchema,
  updateClaimStatusSchema,
  listEventsSchema,
} from "@/server/lib/validations";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { distributionEvent } from "@/server/db/schema";

export const distributionRouter = createTRPCRouter({

  // ── public ──────────────────────────────────────────────────────────────────

  listEvents: publicProcedure
    .input(listEventsSchema)
    .query(async ({ ctx, input }) => {
      return distributionService.listActiveEvents(input.city);
    }),

  getEvent: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const event = await distributionService.getEventById(input.id);
      if (!event) throw new TRPCError({ code: "NOT_FOUND" });
      return event;
    }),

  // ── owner (protected) ────────────────────────────────────────────────────────

  createEvent: protectedProcedure
    .input(createDistributionEventSchema)
    .mutation(async ({ ctx, input }) => {
      return distributionService.createEvent({
        ...input,
        ownerId: ctx.session.user.id,
      });
    }),

  updateEvent: protectedProcedure
    .input(updateDistributionEventSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.db.query.distributionEvent.findFirst({
        where: eq(distributionEvent.id, id),
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.ownerId !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN" });

      const [updated] = await ctx.db
        .update(distributionEvent)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(distributionEvent.id, id))
        .returning();

      return updated;
    }),

  deactivateEvent: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      return distributionService.deactivateEvent(input.id, ctx.session.user.id);
    }),

  myEvents: protectedProcedure.query(async ({ ctx }) => {
    return distributionService.listByOwner(ctx.session.user.id);
  }),

  updateClaimStatus: protectedProcedure
    .input(updateClaimStatusSchema)
    .mutation(async ({ ctx, input }) => {
      return distributionService.updateClaimStatus({
        claimId:  input.claimId,
        status:   input.status,
        ownerId:  ctx.session.user.id,
      });
    }),

  // ── donor / user (protected) ─────────────────────────────────────────────────

  claimEvent: protectedProcedure
    .input(createClaimSchema)
    .mutation(async ({ ctx, input }) => {
      return distributionService.claimEvent({
        eventId:    input.eventId,
        claimantId: ctx.session.user.id,
        peopleCount: input.peopleCount,
        notes:      input.notes,
      });
    }),

  myClaims: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.donationClaim.findMany({
      where: (claim, { eq }) => eq(claim.claimantId, ctx.session.user.id),
      with: {
        event: {
          with: {
            donation: { with: { images: true } },
            owner: { with: { profile: true } },
          },
        },
      },
    });
  }),
});