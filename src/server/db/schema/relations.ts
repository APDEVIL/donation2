import { relations } from "drizzle-orm";
import { user, session, account } from "./auth";
import { userProfile } from "./user";
import { donation, donationImage, donationStatusLog } from "./donation";
import { distributionEvent, donationClaim } from "./distribution";
import { achievement, achievementImage } from "./achievement";
import { notification } from "./notification";

export const userRelations = relations(user, ({ one, many }) => ({
  profile: one(userProfile, { fields: [user.id], references: [userProfile.userId] }),
  sessions: many(session),
  accounts: many(account),
  donations: many(donation),
  claims: many(donationClaim),
  distributionEvents: many(distributionEvent),
  achievements: many(achievement),
  notifications: many(notification),
}));

export const userProfileRelations = relations(userProfile, ({ one }) => ({
  user: one(user, { fields: [userProfile.userId], references: [user.id] }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const donationRelations = relations(donation, ({ one, many }) => ({
  donor: one(user, { fields: [donation.donorId], references: [user.id] }),
  images: many(donationImage),
  statusLogs: many(donationStatusLog),
  distributionEvents: many(distributionEvent),
  achievements: many(achievement),
}));

export const donationImageRelations = relations(donationImage, ({ one }) => ({
  donation: one(donation, { fields: [donationImage.donationId], references: [donation.id] }),
}));

export const donationStatusLogRelations = relations(donationStatusLog, ({ one }) => ({
  donation: one(donation, { fields: [donationStatusLog.donationId], references: [donation.id] }),
  changedBy: one(user, { fields: [donationStatusLog.changedById], references: [user.id] }),
}));

export const distributionEventRelations = relations(distributionEvent, ({ one, many }) => ({
  owner: one(user, { fields: [distributionEvent.ownerId], references: [user.id] }),
  donation: one(donation, { fields: [distributionEvent.donationId], references: [donation.id] }),
  claims: many(donationClaim),
}));

export const donationClaimRelations = relations(donationClaim, ({ one }) => ({
  event: one(distributionEvent, { fields: [donationClaim.eventId], references: [distributionEvent.id] }),
  claimant: one(user, { fields: [donationClaim.claimantId], references: [user.id] }),
}));

export const achievementRelations = relations(achievement, ({ one, many }) => ({
  owner: one(user, { fields: [achievement.ownerId], references: [user.id] }),
  donation: one(donation, { fields: [achievement.donationId], references: [donation.id] }),
  images: many(achievementImage),
}));

export const achievementImageRelations = relations(achievementImage, ({ one }) => ({
  achievement: one(achievement, { fields: [achievementImage.achievementId], references: [achievement.id] }),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
  user: one(user, { fields: [notification.userId], references: [user.id] }),
}));