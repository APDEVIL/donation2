import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { db } from "@/server/db";
import { userProfile } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { api, HydrateClient } from "@/trpc/server";
import { SettingsContent } from "@/app/_components/settings-contnent";
import { PageWrapper } from "@/components/layout/page-wrapper";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  await api.user.me.prefetch();

  return (
    <HydrateClient>
      <PageWrapper narrow>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your profile and account preferences
            </p>
          </div>
          <SettingsContent />
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}