import { and, eq, lt, desc, count, sum } from "drizzle-orm";
import { db } from "@/server/db";
import {
  donation, donationImage, donationStatusLog,
} from "@/server/db/schema";
import type { donationStatusEnum } from "@/server/db/schema";
import { notificationService } from "./notification.service";

type DonationStatus = typeof donationStatusEnum.enumValues[number];

const VALID_TRANSITIONS: Record<DonationStatus, DonationStatus[]> = {
  pending:    ["accepted", "cancelled", "expired"],
  accepted:   ["in_transit", "cancelled"],
  in_transit: ["fulfilled", "cancelled"],
  fulfilled:  [],
  expired:    [],
  cancelled:  [],
};

export const donationService = {

  async canTransition(from: DonationStatus, to: DonationStatus): Promise<boolean> {
    return VALID_TRANSITIONS[from]?.includes(to) ?? false;
  },

  async transitionStatus({
    donationId,
    toStatus,
    changedById,
    reason,
  }: {
    donationId: string;
    toStatus: DonationStatus;
    changedById: string;
    reason?: string;
  }) {
    const [current] = await db
      .select({ status: donation.status, donorId: donation.donorId })
      .from(donation)
      .where(eq(donation.id, donationId));

    if (!current) throw new Error("Donation not found");

    if (!(await this.canTransition(current.status, toStatus))) {
      throw new Error(`Cannot transition from ${current.status} to ${toStatus}`);
    }

    await db.transaction(async (tx) => {
      await tx
        .update(donation)
        .set({ status: toStatus, updatedAt: new Date() })
        .where(eq(donation.id, donationId));

      await tx.insert(donationStatusLog).values({
        donationId,
        fromStatus: current.status,
        toStatus,
        changedById,
        reason,
      });
    });

    // fire notification to donor on key transitions
    if (toStatus === "accepted" || toStatus === "fulfilled" || toStatus === "cancelled") {
      const typeMap: Record<string, "donation_accepted" | "donation_fulfilled" | "donation_cancelled"> = {
        accepted:  "donation_accepted",
        fulfilled: "donation_fulfilled",
        cancelled: "donation_cancelled",
      };
      await notificationService.create({
        userId: current.donorId,
        type: typeMap[toStatus]!,
        title: `Donation ${toStatus}`,
        message: `Your donation has been marked as ${toStatus}.`,
        referenceId: donationId,
        referenceType: "donation",
      });
    }

    return { success: true };
  },

  async create({
    donorId,
    data,
    imageKeys,
  }: {
    donorId: string;
    data: {
      title: string;
      description?: string;
      category: typeof donation.$inferInsert["category"];
      quantityKg: number;
      servings?: number;
      pickupAddress: string;
      pickupCity: string;
      expiresAt: Date;
      isPerishable: boolean;
      notes?: string;
    };
    imageKeys: { url: string; key: string; isPrimary: boolean }[];
  }) {
    return db.transaction(async (tx) => {
      const [newDonation] = await tx
        .insert(donation)
        .values({ ...data, donorId })
        .returning();

      if (imageKeys.length > 0) {
        await tx.insert(donationImage).values(
          imageKeys.map((img) => ({ ...img, donationId: newDonation!.id })),
        );
      }

      await tx.insert(donationStatusLog).values({
        donationId: newDonation!.id,
        fromStatus: undefined,
        toStatus: "pending",
        changedById: donorId,
        reason: "Donation created",
      });

      return newDonation;
    });
  },

  async markExpired() {
    const expired = await db
      .select({ id: donation.id, donorId: donation.donorId })
      .from(donation)
      .where(
        and(
          eq(donation.status, "pending"),
          lt(donation.expiresAt, new Date()),
        ),
      );

    for (const d of expired) {
      await this.transitionStatus({
        donationId: d.id,
        toStatus: "expired",
        changedById: d.donorId,
        reason: "Auto-expired by system",
      });

      await notificationService.create({
        userId: d.donorId,
        type: "donation_expired",
        title: "Donation expired",
        message: "One of your donations has expired without being accepted.",
        referenceId: d.id,
        referenceType: "donation",
      });
    }

    return expired.length;
  },

  async getByDonor(donorId: string) {
    return db.query.donation.findMany({
      where: eq(donation.donorId, donorId),
      with: { images: true, statusLogs: true },
      orderBy: [desc(donation.createdAt)],
    });
  },

  async getById(id: string) {
    return db.query.donation.findFirst({
      where: eq(donation.id, id),
      with: {
        images: true,
        statusLogs: { orderBy: [desc(donationStatusLog.createdAt)] },
        donor: { with: { profile: true } },
      },
    });
  },

  async listPending(city?: string) {
    return db.query.donation.findMany({
      where: city
        ? and(eq(donation.status, "pending"), eq(donation.pickupCity, city))
        : eq(donation.status, "pending"),
      with: { images: true, donor: { with: { profile: true } } },
      orderBy: [desc(donation.createdAt)],
    });
  },

  async getDonorStats(donorId: string) {
    const [totals] = await db
      .select({
        totalDonations: count(donation.id),
        totalKg: sum(donation.quantityKg),
      })
      .from(donation)
      .where(and(eq(donation.donorId, donorId), eq(donation.status, "fulfilled")));

    return {
      totalDonations: Number(totals?.totalDonations ?? 0),
      totalKg: Number(totals?.totalKg ?? 0),
    };
  },
};