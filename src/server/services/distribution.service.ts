import { and, eq, count, desc } from "drizzle-orm";
import { db } from "@/server/db";
import { distributionEvent, donationClaim } from "@/server/db/schema";
import { donationService } from "./donation.service";
import { notificationService } from "./notification.service";

export const distributionService = {

  async createEvent(data: typeof distributionEvent.$inferInsert) {
    const [event] = await db.insert(distributionEvent).values(data).returning();
    return event;
  },

  async getEventById(id: string) {
    return db.query.distributionEvent.findFirst({
      where: eq(distributionEvent.id, id),
      with: {
        donation: { with: { images: true } },
        owner: { with: { profile: true } },
        claims: { with: { claimant: { with: { profile: true } } } },
      },
    });
  },

  async listActiveEvents(city?: string) {
    return db.query.distributionEvent.findMany({
      where: city
        ? and(eq(distributionEvent.isActive, true), eq(distributionEvent.city, city))
        : eq(distributionEvent.isActive, true),
      with: {
        donation: { with: { images: true } },
        owner: { with: { profile: true } },
      },
      orderBy: [desc(distributionEvent.scheduledAt)],
    });
  },

  async listByOwner(ownerId: string) {
    return db.query.distributionEvent.findMany({
      where: eq(distributionEvent.ownerId, ownerId),
      with: { donation: true, claims: true },
      orderBy: [desc(distributionEvent.createdAt)],
    });
  },

  async claimEvent({
    eventId,
    claimantId,
    peopleCount,
    notes,
  }: {
    eventId: string;
    claimantId: string;
    peopleCount: number;
    notes?: string;
  }) {
    const event = await db.query.distributionEvent.findFirst({
      where: and(eq(distributionEvent.id, eventId), eq(distributionEvent.isActive, true)),
      with: { claims: true },
    });

    if (!event) throw new Error("Event not found or inactive");

    const existingClaim = event.claims.find((c) => c.claimantId === claimantId);
    if (existingClaim) throw new Error("You have already claimed this event");

    if (event.maxClaims !== null && event.claims.length >= event.maxClaims) {
      throw new Error("This event has reached its maximum number of claims");
    }

    const [claim] = await db
      .insert(donationClaim)
      .values({ eventId, claimantId, peopleCount, notes })
      .returning();

    // notify owner
    await notificationService.create({
      userId: event.ownerId,
      type: "claim_approved",
      title: "New claim on your event",
      message: `Someone has claimed your distribution event.`,
      referenceId: eventId,
      referenceType: "claim",
    });

    return claim;
  },

  async updateClaimStatus({
    claimId,
    status,
    ownerId,
  }: {
    claimId: string;
    status: typeof donationClaim.$inferSelect["status"];
    ownerId: string;
  }) {
    const claim = await db.query.donationClaim.findFirst({
      where: eq(donationClaim.id, claimId),
      with: { event: true },
    });

    if (!claim) throw new Error("Claim not found");
    if (claim.event.ownerId !== ownerId) throw new Error("Not authorized");

    const [updated] = await db
      .update(donationClaim)
      .set({ status, updatedAt: new Date() })
      .where(eq(donationClaim.id, claimId))
      .returning();

    const notifType =
      status === "approved" ? "claim_approved"
      : status === "rejected" ? "claim_rejected"
      : status === "picked_up" ? "claim_picked_up"
      : null;

    if (notifType) {
      await notificationService.create({
        userId: claim.claimantId,
        type: notifType,
        title: `Claim ${status}`,
        message: `Your claim has been ${status}.`,
        referenceId: claimId,
        referenceType: "claim",
      });
    }

    // auto-fulfill donation when all claims picked up
    if (status === "picked_up") {
      const [result] = await db
        .select({ pending: count(donationClaim.id) })
        .from(donationClaim)
        .where(
          and(
            eq(donationClaim.eventId, claim.eventId),
            eq(donationClaim.status, "pending"),
          ),
        );

      if (Number(result?.pending ?? 0) === 0) {
        await donationService.transitionStatus({
          donationId: claim.event.donationId,
          toStatus: "fulfilled",
          changedById: ownerId,
          reason: "All claims picked up",
        });
      }
    }

    return updated;
  },

  async deactivateEvent(eventId: string, ownerId: string) {
    const event = await db.query.distributionEvent.findFirst({
      where: eq(distributionEvent.id, eventId),
    });
    if (!event) throw new Error("Event not found");
    if (event.ownerId !== ownerId) throw new Error("Not authorized");

    await db
      .update(distributionEvent)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(distributionEvent.id, eventId));

    return { success: true };
  },
};