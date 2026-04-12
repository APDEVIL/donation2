import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@/server/better-auth";
import { headers } from "next/headers";

const f = createUploadthing();

// ── Auth helper ───────────────────────────────────────────────────────────────

const getUser = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
};

// ── File Router ───────────────────────────────────────────────────────────────

export const ourFileRouter = {

  // donation images — max 5 images, 4MB each
  donationImages: f({
    image: { maxFileSize: "4MB", maxFileCount: 5 },
  })
    .middleware(async () => {
      const user = await getUser();
      if (!user) throw new Error("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return {
        url:        file.ufsUrl, // <--- CHANGED HERE
        key:        file.key,
        uploadedBy: metadata.userId,
      };
    }),

  // achievement images — max 10 images, 8MB each
  achievementImages: f({
    image: { maxFileSize: "8MB", maxFileCount: 10 },
  })
    .middleware(async () => {
      const user = await getUser();
      if (!user) throw new Error("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return {
        url:        file.ufsUrl, // <--- CHANGED HERE
        key:        file.key,
        uploadedBy: metadata.userId,
      };
    }),

  // avatar upload — single image, 2MB
  avatarImage: f({
    image: { maxFileSize: "2MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const user = await getUser();
      if (!user) throw new Error("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return {
        url:        file.ufsUrl, // <--- CHANGED HERE
        key:        file.key,
        uploadedBy: metadata.userId,
      };
    }),

} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;