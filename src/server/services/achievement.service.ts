import { eq, desc } from "drizzle-orm";
import { db } from "@/server/db";
import { achievement, achievementImage } from "@/server/db/schema";
import { notificationService } from "./notification.service";

export const achievementService = {

  async create({
    ownerId,
    data,
    images,
  }: {
    ownerId: string;
    data: {
      donationId?: string;
      title: string;
      description: string;
      totalMealsServed?: number;
      totalKgDistributed?: number;
      peopleImpacted?: number;
      isPublished?: boolean;
    };
    images: { url: string; key: string; caption?: string; isPrimary: boolean }[];
  }) {
    return db.transaction(async (tx) => {
      const [newAchievement] = await tx
        .insert(achievement)
        .values({ ...data, ownerId })
        .returning();

      if (images.length > 0) {
        await tx.insert(achievementImage).values(
          images.map((img) => ({ ...img, achievementId: newAchievement!.id })),
        );
      }

      return newAchievement;
    });
  },

  async listPublished(limit = 20, offset = 0) {
    return db.query.achievement.findMany({
      where: eq(achievement.isPublished, true),
      with: {
        images: true,
        owner: { with: { profile: true } },
        donation: true,
      },
      orderBy: [desc(achievement.createdAt)],
      limit,
      offset,
    });
  },

  async listByOwner(ownerId: string) {
    return db.query.achievement.findMany({
      where: eq(achievement.ownerId, ownerId),
      with: { images: true, donation: true },
      orderBy: [desc(achievement.createdAt)],
    });
  },

  async getById(id: string) {
    return db.query.achievement.findFirst({
      where: eq(achievement.id, id),
      with: {
        images: true,
        owner: { with: { profile: true } },
        donation: { with: { images: true } },
      },
    });
  },

  async update(
    id: string,
    ownerId: string,
    data: Partial<typeof achievement.$inferInsert>,
  ) {
    const existing = await db.query.achievement.findFirst({
      where: eq(achievement.id, id),
    });
    if (!existing) throw new Error("Achievement not found");
    if (existing.ownerId !== ownerId) throw new Error("Not authorized");

    const [updated] = await db
      .update(achievement)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(achievement.id, id))
      .returning();

    return updated;
  },

  async delete(id: string, ownerId: string) {
    const existing = await db.query.achievement.findFirst({
      where: eq(achievement.id, id),
    });
    if (!existing) throw new Error("Achievement not found");
    if (existing.ownerId !== ownerId) throw new Error("Not authorized");

    await db.delete(achievement).where(eq(achievement.id, id));
    return { success: true };
  },
};