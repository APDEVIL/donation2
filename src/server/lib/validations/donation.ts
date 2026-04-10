import { z } from "zod";

export const foodCategorySchema = z.enum([
  "cooked_meal",
  "raw_ingredients",
  "packaged_food",
  "beverages",
  "dairy",
  "bakery",
  "fruits_vegetables",
  "other",
]);

export const donationStatusSchema = z.enum([
  "pending",
  "accepted",
  "in_transit",
  "fulfilled",
  "expired",
  "cancelled",
]);

export const createDonationSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be under 100 characters"),
  description: z.string().max(500).optional(),
  category: foodCategorySchema,
  quantityKg: z
    .number()
    .positive("Quantity must be positive")
    .max(10000, "Quantity seems too large"),
  servings: z.number().int().positive().optional(),
  pickupAddress: z.string().min(5, "Please enter a valid address"),
  pickupCity: z.string().min(2, "Please enter a valid city"),
  expiresAt: z
    .date()
    .refine((d) => d > new Date(), "Expiry must be in the future"),
  isPerishable: z.boolean().default(true),
  notes: z.string().max(300).optional(),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        key: z.string(),
        isPrimary: z.boolean(),
      }),
    )
    .max(5, "Maximum 5 images allowed")
    .optional()
    .default([]),
});

export const updateDonationSchema = createDonationSchema
  .omit({ images: true })
  .partial()
  .extend({
    id: z.string().uuid(),
  });

export const transitionStatusSchema = z.object({
  donationId: z.string().uuid(),
  toStatus: donationStatusSchema,
  reason: z.string().max(200).optional(),
});

export const listDonationsSchema = z.object({
  city: z.string().optional(),
  category: foodCategorySchema.optional(),
  status: donationStatusSchema.optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

export type CreateDonationInput  = z.infer<typeof createDonationSchema>;
export type UpdateDonationInput  = z.infer<typeof updateDonationSchema>;
export type TransitionStatusInput = z.infer<typeof transitionStatusSchema>;
export type ListDonationsInput   = z.infer<typeof listDonationsSchema>;