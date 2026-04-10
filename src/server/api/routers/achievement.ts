import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/api/trpc";
import { achievementService } from "@/server/services/achievement.service";
import { uploadService }      from "@/server/services/upload.service";
import {
  createAchievementSchema,
  updateAchievementSchema,
  listAchievementsSchema,
} from "@/server/lib/validations";
import { TRPCError } from "@trpc/server";

export const achievementRouter = createTRPCRouter({

  // ── public ──────────────────────────────────────────────────────────────────

  list: publicProcedure
    .input(listAchievementsSchema)
    .query(async ({ ctx, input }) => {
      return achievementService.listPublished(input.limit, input.offset);
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const result = await achievementService.getById(input.id);
      if (!result) throw new TRPCError({ code: "NOT_FOUND" });
      return result;
    }),

  // ── owner (protected) ────────────────────────────────────────────────────────

  create: protectedProcedure
    .input(createAchievementSchema)
    .mutation(async ({ ctx, input }) => {
      const { images, ...data } = input;
      return achievementService.create({
        ownerId: ctx.session.user.id,
        data,
        images,
      });
    }),

  update: protectedProcedure
    .input(updateAchievementSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      return achievementService.update(id, ctx.session.user.id, data);
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await uploadService.deleteAchievementImages(input.id);
      return achievementService.delete(input.id, ctx.session.user.id);
    }),

  myAchievements: protectedProcedure.query(async ({ ctx }) => {
    return achievementService.listByOwner(ctx.session.user.id);
  }),
});