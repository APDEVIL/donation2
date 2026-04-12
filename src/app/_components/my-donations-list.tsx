"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Trash2, Eye, MoreVertical, Loader2 } from "lucide-react";
import { api } from "@/trpc/react";
import { DonationStatusBadge } from "@/components/donation/donation-status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { formatKg, formatDate } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/server/lib/utils/donation-status";
import { useRole } from "@/hooks/use-role";
import { useState } from "react";

const STATUS_OPTIONS = [
  { value: "pending",    label: "Pending Pickup" },
  { value: "accepted",   label: "Accepted"       },
  { value: "in_transit", label: "In Transit"     },
  { value: "fulfilled",  label: "Fulfilled"      },
  { value: "cancelled",  label: "Cancelled"      },
] as const;

function StatusControl({ donationId, currentStatus }: {
  donationId: string;
  currentStatus: string;
}) {
  const utils = api.useUtils();
  const { mutate, isPending } = api.donation.transitionStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      void utils.donation.myDonations.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="flex items-center gap-1.5">
      <Select
        value={currentStatus}
        disabled={isPending}
        onValueChange={(val) => mutate({ donationId, toStatus: val as any })}
      >
        <SelectTrigger className="h-7 w-36 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s.value} value={s.value} className="text-xs">
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
    </div>
  );
}

export function MyDonationsList() {
  const utils = api.useUtils();
  const { isOwner } = useRole();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: donations = [], isLoading } = api.donation.myDonations.useQuery({
    limit: 20, offset: 0,
  });

  const deleteMutation = api.donation.delete.useMutation({
    onSuccess: () => {
      toast.success("Donation deleted");
      void utils.donation.myDonations.invalidate();
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (donations.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">🍱</span>
        <p className="text-sm">No donations yet</p>
        <Button asChild size="sm">
          <Link href="/dashboard/donations/new">Post your first donation</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {donations.map((donation) => (
          <div
            key={donation.id}
            className="flex items-center gap-4 rounded-xl border bg-card p-4"
          >
            {/* Info */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-medium">{donation.title}</p>
                <DonationStatusBadge status={donation.status} />
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span>{CATEGORY_LABELS[donation.category]}</span>
                <span>{formatKg(donation.quantityKg)}</span>
                <span>{donation.pickupCity}</span>
                <span>Posted {formatDate(donation.createdAt)}</span>
              </div>
              {/* ✅ Status dropdown for owners */}
              {isOwner && (
                <div className="pt-1">
                  <StatusControl
                    donationId={donation.id}
                    currentStatus={donation.status}
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/donations/${donation.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View public page
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/donations/${donation.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    Detail & status log
                  </Link>
                </DropdownMenuItem>
                {donation.status === "pending" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/donations/${donation.id}/edit`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setDeleteId(donation.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete donation?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this donation and all its images.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}