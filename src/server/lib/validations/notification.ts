import { z } from "zod";

export const notificationTypeSchema = z.enum([
  "donation_accepted",
  "donation_fulfilled",
  "donation_expired",
  "donation_cancelled",
  "claim_approved",
  "claim_rejected",
  "claim_picked_up",
  "new_achievement",
  "new_distribution_event",
]);

export const createNotificationSchema = z.object({
  userId: z.string(),
  type: notificationTypeSchema,
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  referenceId: z.string().optional(),
  referenceType: z.enum(["donation", "claim", "achievement", "event"]).optional(),
});

export const markReadSchema = z.object({
  notificationId: z.string().uuid(),
});

export const listNotificationsSchema = z.object({
  limit: z.number().int().min(1).max(100).default(30),
  offset: z.number().int().min(0).default(0),
});

export type CreateNotificationInput   = z.infer<typeof createNotificationSchema>;
export type MarkReadInput             = z.infer<typeof markReadSchema>;
export type ListNotificationsInput    = z.infer<typeof listNotificationsSchema>;