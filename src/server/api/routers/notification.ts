import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notificationService } from "@/server/services/notification.service";
import { markReadSchema, listNotificationsSchema } from "@/server/lib/validations";

export const notificationRouter = createTRPCRouter({

  list: protectedProcedure
    .input(listNotificationsSchema)
    .query(async ({ ctx, input }) => {
      return notificationService.listByUser(
        ctx.session.user.id,
        input.limit,
        input.offset,
      );
    }),

  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    return notificationService.countUnread(ctx.session.user.id);
  }),

  markRead: protectedProcedure
    .input(markReadSchema)
    .mutation(async ({ ctx, input }) => {
      return notificationService.markRead(input.notificationId, ctx.session.user.id);
    }),

  markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
    return notificationService.markAllRead(ctx.session.user.id);
  }),
});