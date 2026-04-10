import { pgTable, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { donation } from "./donation";

export const achievement = pgTable("achievement", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  donationId: text("donation_id").references(() => donation.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  totalMealsServed: integer("total_meals_served"),
  totalKgDistributed: integer("total_kg_distributed"),
  peopleImpacted: integer("people_impacted"),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const achievementImage = pgTable("achievement_image", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  achievementId: text("achievement_id").notNull().references(() => achievement.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  key: text("key").notNull(),
  caption: text("caption"),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});