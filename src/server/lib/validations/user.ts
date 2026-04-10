import { z } from "zod";

export const userRoleSchema = z.enum(["donor", "owner"]);

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be under 80 characters")
    .optional(),
  phone: z
    .string()
    .regex(/^\+?[0-9\s\-()]{7,20}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),
  address: z.string().max(200).optional(),
  city: z.string().max(80).optional(),
  bio: z.string().max(300).optional(),
  avatarUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const setRoleSchema = z.object({
  role: userRoleSchema,
});

export const getUserStatsSchema = z.object({
  userId: z.string(),
});

export const leaderboardSchema = z.object({
  limit: z.number().int().min(1).max(50).default(10),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SetRoleInput        = z.infer<typeof setRoleSchema>;
export type LeaderboardInput    = z.infer<typeof leaderboardSchema>;