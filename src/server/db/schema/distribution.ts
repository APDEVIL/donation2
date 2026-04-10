import {
  pgTable, text, timestamp, integer,
  pgEnum, boolean,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { donation } from "./donation";

export const claimStatusEnum = pgEnum("claim_status", [
  "pending",
  "approved",
  "rejected",
  "picked_up",
  "delivered",
]);

export const distributionEvent = pgTable("distribution_event", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  donationId: text("donation_id").notNull().references(() => donation.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  location: text("location").notNull(),
  city: text("city").notNull(),
  maxClaims: integer("max_claims"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const donationClaim = pgTable("donation_claim", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  eventId: text("event_id").notNull().references(() => distributionEvent.id, { onDelete: "cascade" }),
  claimantId: text("claimant_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  status: claimStatusEnum("status").notNull().default("pending"),
  peopleCount: integer("people_count").notNull().default(1),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});