import { z } from "zod";

export const claimStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
  "picked_up",
  "delivered",
]);

export const createDistributionEventSchema = z.object({
  donationId: z.string().uuid("Invalid donation ID"),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  description: z.string().max(500).optional(),
  scheduledAt: z
    .date()
    .refine((d) => d > new Date(), "Scheduled time must be in the future"),
  location: z.string().min(5, "Please enter a valid location"),
  city: z.string().min(2, "Please enter a valid city"),
  maxClaims: z
    .number()
    .int()
    .positive()
    .max(10000)
    .optional(),
});

export const updateDistributionEventSchema = createDistributionEventSchema
  .partial()
  .extend({
    id: z.string().uuid(),
  });

export const createClaimSchema = z.object({
  eventId: z.string().uuid("Invalid event ID"),
  peopleCount: z
    .number()
    .int()
    .min(1, "At least 1 person required")
    .max(500, "People count seems too large"),
  notes: z.string().max(300).optional(),
});

export const updateClaimStatusSchema = z.object({
  claimId: z.string().uuid(),
  status: claimStatusSchema,
});

export const listEventsSchema = z.object({
  city: z.string().optional(),
  isActive: z.boolean().optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

export type CreateDistributionEventInput = z.infer<typeof createDistributionEventSchema>;
export type UpdateDistributionEventInput = z.infer<typeof updateDistributionEventSchema>;
export type CreateClaimInput             = z.infer<typeof createClaimSchema>;
export type UpdateClaimStatusInput       = z.infer<typeof updateClaimStatusSchema>;
export type ListEventsInput              = z.infer<typeof listEventsSchema>;