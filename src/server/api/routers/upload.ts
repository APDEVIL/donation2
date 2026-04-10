import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { donationImage, achievementImage } from "@/server/db/schema";
import { TRPCError } from "@trpc/server";

const f = createUploadthing();

// ── Uploadthing file router (used in /api/uploadthing route) ─────────────────

export const ourFileRouter = {
  donationImages: f({ image: { maxFileSize: "4MB", maxFileCount: 5 } })
    .middleware(async ({ req }) => {
      // auth is handled by better-auth session check in the route handler
      return { uploadedBy: "user" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url, key: file.key };
    }),

  achievementImages: f({ image: { maxFileSize: "8MB", maxFileCount: 10 } })
    .middleware(async ({ req }) => {
      return { uploadedBy: "user" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.url, key: file.key };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

// ── tRPC upload router (attach / remove images after upload) ─────────────────

export const uploadRouter = createTRPCRouter({

  attachDonationImage: protectedProcedure
    .input(z.object({
      donationId: z.string().uuid(),
      url:        z.string().url(),
      key:        z.string(),
      isPrimary:  z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const [image] = await ctx.db
        .insert(donationImage)
        .values(input)
        .returning();
      return image;
    }),

  attachAchievementImage: protectedProcedure
    .input(z.object({
      achievementId: z.string().uuid(),
      url:           z.string().url(),
      key:           z.string(),
      caption:       z.string().optional(),
      isPrimary:     z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const [image] = await ctx.db
        .insert(achievementImage)
        .values(input)
        .returning();
      return image;
    }),
});