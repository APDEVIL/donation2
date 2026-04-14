import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { MyClaimsList } from "@/app/_components/my-claims-list";
import { PageWrapper } from "@/components/layout/page-wrapper";

export const metadata: Metadata = { title: "My Claims" };

export default async function MyClaimsPage() {
  await api.distribution.myClaims.prefetch();

  return (
    <HydrateClient>
      <PageWrapper>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My claims</h1>
            <p className="text-muted-foreground">
              Track the distribution events you have claimed
            </p>
          </div>
          <MyClaimsList />
        </div>
      </PageWrapper>
    </HydrateClient>
  );
}