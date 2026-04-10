import {
  pgTable, text, timestamp, integer,
  pgEnum, real, boolean,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const donationStatusEnum = pgEnum("donation_status", [
  "pending",
  "accepted",
  "in_transit",
  "fulfilled",
  "expired",
  "cancelled",
]);

export const foodCategoryEnum = pgEnum("food_category", [
  "cooked_meal",
  "raw_ingredients",
  "packaged_food",
  "beverages",
  "dairy",
  "bakery",
  "fruits_vegetables",
  "other",
]);

export const donation = pgTable("donation", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  donorId: text("donor_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  category: foodCategoryEnum("category").notNull(),
  quantityKg: real("quantity_kg").notNull(),
  servings: integer("servings"),
  status: donationStatusEnum("status").notNull().default("pending"),
  pickupAddress: text("pickup_address").notNull(),
  pickupCity: text("pickup_city").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  isPerishable: boolean("is_perishable").notNull().default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const donationImage = pgTable("donation_image", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  donationId: text("donation_id").notNull().references(() => donation.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  key: text("key").notNull(),          // uploadthing file key
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const donationStatusLog = pgTable("donation_status_log", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  donationId: text("donation_id").notNull().references(() => donation.id, { onDelete: "cascade" }),
  fromStatus: donationStatusEnum("from_status"),
  toStatus: donationStatusEnum("to_status").notNull(),
  changedById: text("changed_by_id").references(() => user.id, { onDelete: "set null" }),
  reason: text("reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});