import { eq, and, desc, count } from "drizzle-orm";
import { db } from "@/server/db";
import { notification } from "@/server/db/schema";

export const notificationService = {

  async create(data: {
    userId: string;
    type: typeof notification.$inferInsert["type"];
    title: string;
    message: string;
    referenceId?: string;
    referenceType?: string;
  }) {
    const [notif] = await db.insert(notification).values(data).returning();
    return notif;
  },

  async listByUser(userId: string, limit = 30, offset = 0) {
    return db.query.notification.findMany({
      where: eq(notification.userId, userId),
      orderBy: [desc(notification.createdAt)],
      limit,
      offset,
    });
  },

  async countUnread(userId: string): Promise<number> {
    const [result] = await db
      .select({ total: count(notification.id) })
      .from(notification)
      .where(and(eq(notification.userId, userId), eq(notification.isRead, false)));

    return Number(result?.total ?? 0);
  },

  async markRead(notificationId: string, userId: string) {
    const [updated] = await db
      .update(notification)
      .set({ isRead: true })
      .where(and(eq(notification.id, notificationId), eq(notification.userId, userId)))
      .returning();

    return updated;
  },

  async markAllRead(userId: string) {
    await db
      .update(notification)
      .set({ isRead: true })
      .where(and(eq(notification.userId, userId), eq(notification.isRead, false)));

    return { success: true };
  },
};