import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";
import { eq, and, desc, asc } from "drizzle-orm";
import { donation, donationImage } from "@/server/db/schema";
import { donationService }  from "@/server/services/donation.service";
import { uploadService }    from "@/server/services/upload.service";
import {
  createDonationSchema,
  updateDonationSchema,
  transitionStatusSchema,
  listDonationsSchema,
} from "@/server/lib/validations";
import { TRPCError } from "@trpc/server";

export const donationRouter = createTRPCRouter({

  // ── public ──────────────────────────────────────────────────────────────────

  list: publicProcedure
    .input(listDonationsSchema)
    .query(async ({ ctx, input }) => {
      return donationService.listPending(input.city);
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const result = await donationService.getById(input.id);
      if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "Donation not found" });
      return result;
    }),

  // public gallery — fulfilled donations with images (for homepage display)
  gallery: publicProcedure
    .input(z.object({
      limit:  z.number().int().min(1).max(50).default(12),
      offset: z.number().int().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      return ctx.db.query.donation.findMany({
        where: eq(donation.status, "fulfilled"),
        with: {
          images:  true,
          donor:   { with: { profile: true } },
        },
        orderBy: [desc(donation.updatedAt)],
        limit:   input.limit,
        offset:  input.offset,
      });
    }),

  // ── donor (protected) ────────────────────────────────────────────────────────

  create: protectedProcedure
    .input(createDonationSchema)
    .mutation(async ({ ctx, input }) => {
      const { images, ...data } = input;
      return donationService.create({
        donorId: ctx.session.user.id,
        data: { ...data, expiresAt: data.expiresAt },
        imageKeys: images,
      });
    }),

  update: protectedProcedure
    .input(updateDonationSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.db.query.donation.findFirst({
        where: eq(donation.id, id),
      });

      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.donorId !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your donation" });
      if (existing.status !== "pending")
        throw new TRPCError({ code: "BAD_REQUEST", message: "Only pending donations can be edited" });

      const [updated] = await ctx.db
        .update(donation)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(donation.id, id))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.donation.findFirst({
        where: eq(donation.id, input.id),
      });

      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.donorId !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN" });
      if (existing.status !== "pending")
        throw new TRPCError({ code: "BAD_REQUEST", message: "Only pending donations can be deleted" });

      await uploadService.deleteDonationImages(input.id);
      await ctx.db.delete(donation).where(eq(donation.id, input.id));

      return { success: true };
    }),

  // donor's own donation list
  myDonations: protectedProcedure
    .input(z.object({
      limit:  z.number().int().min(1).max(100).default(20),
      offset: z.number().int().min(0).default(0),
    }))
    .query(async ({ ctx, input }) => {
      return ctx.db.query.donation.findMany({
        where:    eq(donation.donorId, ctx.session.user.id),
        with:     { images: true, statusLogs: true },
        orderBy:  [desc(donation.createdAt)],
        limit:    input.limit,
        offset:   input.offset,
      });
    }),

  // ── owner actions (protected) ────────────────────────────────────────────────

  // owner transitions donation status (accept, mark in_transit, fulfil, cancel)
  transitionStatus: protectedProcedure
    .input(transitionStatusSchema)
    .mutation(async ({ ctx, input }) => {
      return donationService.transitionStatus({
        donationId:  input.donationId,
        toStatus:    input.toStatus,
        changedById: ctx.session.user.id,
        reason:      input.reason,
      });
    }),

  // set primary image
  setPrimaryImage: protectedProcedure
    .input(z.object({
      donationId: z.string().uuid(),
      imageId:    z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.donation.findFirst({
        where: eq(donation.id, input.donationId),
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.donorId !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN" });

      return uploadService.setPrimaryImage(input.donationId, input.imageId);
    }),

  // remove single image
  removeImage: protectedProcedure
    .input(z.object({
      donationId: z.string().uuid(),
      imageId:    z.string().uuid(),
      fileKey:    z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.donation.findFirst({
        where: eq(donation.id, input.donationId),
      });
      if (!existing) throw new TRPCError({ code: "NOT_FOUND" });
      if (existing.donorId !== ctx.session.user.id)
        throw new TRPCError({ code: "FORBIDDEN" });

      await uploadService.deleteFile(input.fileKey);
      await ctx.db
        .delete(donationImage)
        .where(eq(donationImage.id, input.imageId));

      return { success: true };
    }),
});