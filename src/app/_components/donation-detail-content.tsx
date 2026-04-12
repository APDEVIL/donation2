"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { api } from "@/trpc/react";
import { DonationDetailView } from "@/components/donation/donation-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";

const STATUS_OPTIONS = [
  { value: "pending",    label: "Pending Pickup" },
  { value: "accepted",   label: "Accepted" },
  { value: "in_transit", label: "In Transit" },
  { value: "fulfilled",  label: "Fulfilled" },
  { value: "cancelled",  label: "Cancelled" },
] as const;

function OwnerStatusControl({ donationId, currentStatus }: {
  donationId: string;
  currentStatus: string;
}) {
  const utils = api.useUtils();
  const { mutate, isPending } = api.donation.transitionStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      void utils.donation.getById.invalidate({ id: donationId });
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="rounded-lg border p-4 space-y-2">
      <p className="text-sm font-medium">Update status</p>
      <div className="flex items-center gap-2">
        <Select
          value={currentStatus}
          disabled={isPending}
          onValueChange={(val) =>
            mutate({
              donationId,
              toStatus: val as any,
            })
          }
        >
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {isPending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
    </div>
  );
}

export function DonationDetailContent({ id }: { id: string }) {
  const { data: donation, isLoading: isDonationLoading } = api.donation.getById.useQuery({ id });
  const { data: session, isLoading: isSessionLoading } = api.auth.getSession.useQuery();

  if (isDonationLoading || isSessionLoading) return <DonationDetailSkeleton />;
  if (!donation) return notFound();

  const isOwner = session?.user?.id === donation.donorId;

  return (
    <div className="space-y-6">
      {isOwner && (
        <Alert className="border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">
          <Info className="h-4 w-4 stroke-blue-600 dark:stroke-blue-400" />
          <AlertDescription className="flex items-center justify-between ml-2">
            <span>This is how the public sees your donation.</span>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-8 border-blue-300 hover:bg-blue-100 dark:border-blue-800 dark:hover:bg-blue-900"
            >
              <Link href={`/dashboard/donations/${id}`}>Manage Donation</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <DonationDetailView
        donation={donation}
        showStatusLog={isOwner}
        actionSlot={
          isOwner ? (
            <OwnerStatusControl
              donationId={donation.id}
              currentStatus={donation.status}
            />
          ) : undefined
        }
      />
    </div>
  );
}

function DonationDetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Skeleton className="h-20 rounded-lg" />
          <Skeleton className="h-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}