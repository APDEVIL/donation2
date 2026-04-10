import { pgTable, text, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const notificationTypeEnum = pgEnum("notification_type", [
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

export const notification = pgTable("notification", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  type: notificationTypeEnum("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  referenceId: text("reference_id"),     // donationId | claimId | achievementId
  referenceType: text("reference_type"), // "donation" | "claim" | "achievement"
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});