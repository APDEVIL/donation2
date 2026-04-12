import type { Metadata } from "next";
import { api, HydrateClient } from "@/trpc/server";
import { NotificationsPageContent } from "@/app/_components/notifications-page-content";
import { PageWrapper } from "@/components/layout/page-wrapper";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  await api.notification.list.prefetch({ limit: 50, offset: 0 });
  await api.notification.unreadCount.prefetch();

  return (
    <HydrateClient>
      <PageWrapper narrow>
        <NotificationsPageContent />
      </PageWrapper>
    </HydrateClient>
  );
}