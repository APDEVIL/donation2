import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { donationImage, achievementImage } from "@/server/db/schema";
import { UTApi } from "uploadthing/server";

const utapi = new UTApi();

export const uploadService = {

  async deleteFile(key: string) {
    await utapi.deleteFiles(key);
  },

  async deleteDonationImages(donationId: string) {
    const images = await db
      .select({ key: donationImage.key })
      .from(donationImage)
      .where(eq(donationImage.donationId, donationId));

    if (images.length > 0) {
      await utapi.deleteFiles(images.map((i) => i.key));
    }

    await db.delete(donationImage).where(eq(donationImage.donationId, donationId));
    return { deleted: images.length };
  },

  async deleteAchievementImages(achievementId: string) {
    const images = await db
      .select({ key: achievementImage.key })
      .from(achievementImage)
      .where(eq(achievementImage.achievementId, achievementId));

    if (images.length > 0) {
      await utapi.deleteFiles(images.map((i) => i.key));
    }

    await db
      .delete(achievementImage)
      .where(eq(achievementImage.achievementId, achievementId));

    return { deleted: images.length };
  },

  async setPrimaryImage(donationId: string, imageId: string) {
    // unset all first
    await db
      .update(donationImage)
      .set({ isPrimary: false })
      .where(eq(donationImage.donationId, donationId));

    // set new primary
    const [updated] = await db
      .update(donationImage)
      .set({ isPrimary: true })
      .where(eq(donationImage.id, imageId))
      .returning();

    return updated;
  },
};