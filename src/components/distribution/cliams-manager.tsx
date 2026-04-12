"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Users } from "lucide-react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { ClaimCard } from "./claim-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DistributionEvent } from "@/types";

interface ClaimsManagerProps {
  event: DistributionEvent;
}

type ClaimStatus = "pending" | "approved" | "rejected" | "picked_up" | "delivered";

export function ClaimsManager({ event }: ClaimsManagerProps) {
  const utils = api.useUtils();

  const updateStatus = api.distribution.updateClaimStatus.useMutation({
    onSuccess: (_, vars) => {
      toast.success(`Claim marked as ${vars.status.replace("_", " ")}`);
      void utils.distribution.getEvent.invalidate({ id: event.id });
    },
    onError: (err) => {
      toast.error(err.message ?? "Failed to update claim");
    },
  });

  const claims = event.claims ?? [];

  const byStatus = {
    pending:   claims.filter((c) => c.status === "pending"),
    approved:  claims.filter((c) => c.status === "approved"),
    picked_up: claims.filter((c) => c.status === "picked_up"),
    rejected:  claims.filter((c) => c.status === "rejected"),
  };

  function handleUpdate(claimId: string, status: ClaimStatus) {
    updateStatus.mutate({ claimId, status });
  }

  if (claims.length === 0) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-muted-foreground">
        <Users className="h-8 w-8 opacity-40" />
        <p className="text-sm">No claims yet</p>
      </div>
    );
  }

  return (
    <Tabs defaultValue="pending" className="space-y-4">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="pending" className="gap-1.5">
          Pending
          {byStatus.pending.length > 0 && (
            <span className="rounded-full bg-yellow-100 px-1.5 py-0.5 text-xs text-yellow-800">
              {byStatus.pending.length}
            </span>
          )}
        </TabsTrigger>
        <TabsTrigger value="approved">Approved</TabsTrigger>
        <TabsTrigger value="picked_up">Picked up</TabsTrigger>
        <TabsTrigger value="rejected">Rejected</TabsTrigger>
      </TabsList>

      {/* Pending */}
      <TabsContent value="pending" className="space-y-3">
        {byStatus.pending.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No pending claims</p>
        ) : (
          byStatus.pending.map((claim) => (
            <ClaimCard
              key={claim.id}
              claim={claim as any}
              actionSlot={
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    disabled={updateStatus.isPending}
                    onClick={() => handleUpdate(claim.id, "rejected")}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    disabled={updateStatus.isPending}
                    onClick={() => handleUpdate(claim.id, "approved")}
                  >
                    {updateStatus.isPending && (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    )}
                    Approve
                  </Button>
                </div>
              }
            />
          ))
        )}
      </TabsContent>

      {/* Approved */}
      <TabsContent value="approved" className="space-y-3">
        {byStatus.approved.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No approved claims</p>
        ) : (
          byStatus.approved.map((claim) => (
            <ClaimCard
              key={claim.id}
              claim={claim as any}
              actionSlot={
                <Button
                  size="sm"
                  disabled={updateStatus.isPending}
                  onClick={() => handleUpdate(claim.id, "picked_up")}
                >
                  Mark picked up
                </Button>
              }
            />
          ))
        )}
      </TabsContent>

      {/* Picked up */}
      <TabsContent value="picked_up" className="space-y-3">
        {byStatus.picked_up.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No pickups yet</p>
        ) : (
          byStatus.picked_up.map((claim) => (
            <ClaimCard key={claim.id} claim={claim as any} />
          ))
        )}
      </TabsContent>

      {/* Rejected */}
      <TabsContent value="rejected" className="space-y-3">
        {byStatus.rejected.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No rejected claims</p>
        ) : (
          byStatus.rejected.map((claim) => (
            <ClaimCard key={claim.id} claim={claim as any} />
          ))
        )}
      </TabsContent>
    </Tabs>
  );
}