import { z } from "zod";

export const createAchievementSchema = z.object({
  donationId: z.string().uuid().optional(),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(150, "Title must be under 150 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be under 2000 characters"),
  totalMealsServed: z.number().int().positive().optional(),
  totalKgDistributed: z.number().int().positive().optional(),
  peopleImpacted: z.number().int().positive().optional(),
  isPublished: z.boolean().default(true),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        key: z.string(),
        caption: z.string().max(150).optional(),
        isPrimary: z.boolean(),
      }),
    )
    .max(10, "Maximum 10 images allowed")
    .optional()
    .default([]),
});

export const updateAchievementSchema = createAchievementSchema
  .omit({ images: true })
  .partial()
  .extend({
    id: z.string().uuid(),
  });

export const listAchievementsSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

export type CreateAchievementInput = z.infer<typeof createAchievementSchema>;
export type UpdateAchievementInput = z.infer<typeof updateAchievementSchema>;
export type ListAchievementsInput  = z.infer<typeof listAchievementsSchema>;