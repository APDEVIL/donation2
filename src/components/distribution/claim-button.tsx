"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Users } from "lucide-react";
import { api } from "@/trpc/react";
import { useSession } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ClaimButtonProps {
  eventId:     string;
  eventTitle:  string;
  maxClaims:   number | null;
  claimsCount: number;
  isActive:    boolean;
}

export function ClaimButton({
  eventId,
  eventTitle,
  maxClaims,
  claimsCount,
  isActive,
}: ClaimButtonProps) {
  const { isAuthenticated } = useSession();
  const [open, setOpen]       = useState(false);
  const [people, setPeople]   = useState(1);
  const [notes,  setNotes]    = useState("");
  const utils = api.useUtils();

  const isFull = maxClaims !== null && claimsCount >= maxClaims;

  const claim = api.distribution.claimEvent.useMutation({
    onSuccess: () => {
      toast.success("Claim submitted! The organiser will be in touch.");
      void utils.distribution.myClaims.invalidate();
      setOpen(false);
    },
    onError: (err) => {
      toast.error(err.message ?? "Could not submit claim");
    },
  });

  if (!isActive || isFull) {
    return (
      <Button disabled className="w-full" size="lg" variant="secondary">
        {isFull ? "No spots remaining" : "Event closed"}
      </Button>
    );
  }

  if (!isAuthenticated) {
    return (
      <Button asChild className="w-full" size="lg" variant="default">
        <a href="/sign-in">Sign in to claim</a>
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" size="lg">
          <Users className="mr-2 h-4 w-4" />
          Claim this event
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Claim event</DialogTitle>
          <DialogDescription>
            Submitting a claim for <strong>{eventTitle}</strong>. The organiser
            will review and confirm your spot.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="people">Number of people</Label>
            <Input
              id="people"
              type="number"
              min={1}
              max={500}
              value={people}
              onChange={(e) => setPeople(Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              Notes <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="notes"
              placeholder="Any special requirements or message to the organiser..."
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={() => claim.mutate({ eventId, peopleCount: people, notes: notes || undefined })}
            disabled={claim.isPending}
          >
            {claim.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit claim
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}