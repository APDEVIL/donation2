"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, HeartHandshake, Building2, Check } from "lucide-react";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ROLES = [
  {
    value:       "donor" as const,
    icon:        HeartHandshake,
    title:       "Food Donor",
    description: "I want to donate surplus food and help reduce waste. I'll list food items and track their journey to those in need.",
    perks:       ["List donations with photos", "Track donation status", "See your impact score", "Earn donor badges"],
  },
  {
    value:       "owner" as const,
    icon:        Building2,
    title:       "Distribution Owner",
    description: "I manage a distribution centre or organisation. I'll accept donations, organise events, and post achievements.",
    perks:       ["Accept & manage donations", "Create distribution events", "Post impact achievements", "Manage claims"],
  },
];

export function RolePicker() {
  const router   = useRouter();
  const [selected, setSelected] = useState<"donor" | "owner" | null>(null);
  const [loading,  setLoading]  = useState(false);

  const setRole = api.auth.setRole.useMutation({
    onSuccess: () => {
      toast.success("Profile set up! Welcome aboard.");
      router.push("/dashboard");
      router.refresh();
    },
    onError: (err) => {
      toast.error(err.message);
      setLoading(false);
    },
  });

  const ensureProfile = api.auth.ensureProfile.useMutation();

  async function handleContinue() {
    if (!selected) return;
    setLoading(true);
    await ensureProfile.mutateAsync();
    setRole.mutate({ role: selected });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {ROLES.map(({ value, icon: Icon, title, description, perks }) => (
          <button
            key={value}
            onClick={() => setSelected(value)}
            className={cn(
              "relative rounded-xl border-2 p-6 text-left transition-all hover:border-primary/60 hover:shadow-md",
              selected === value
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border bg-card",
            )}
          >
            {selected === value && (
              <span className="absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="h-3 w-3" />
              </span>
            )}

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Icon className="h-6 w-6 text-primary" />
            </div>

            <h3 className="mb-2 text-lg font-semibold">{title}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{description}</p>

            <ul className="space-y-1">
              {perks.map((perk) => (
                <li key={perk} className="flex items-center gap-2 text-sm">
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                  {perk}
                </li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <Button
        className="w-full"
        size="lg"
        disabled={!selected || loading}
        onClick={handleContinue}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Continue as {selected === "donor" ? "Food Donor" : selected === "owner" ? "Distribution Owner" : "..."}
      </Button>
    </div>
  );
}