"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ChevronLeft, ChevronRight, Users, Weight,
  UtensilsCrossed, User, Pencil, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { api } from "@/trpc/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatNumber, formatKg, formatDate, formatRelative } from "@/lib/utils";
import { useSession } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import type { AchievementDetail } from "@/types";

interface AchievementDetailProps {
  achievement: AchievementDetail;
}

export function AchievementDetailView({ achievement }: AchievementDetailProps) {
  const router       = useRouter();
  const { user }     = useSession();
  const [activeIdx, setActiveIdx] = useState(0);
  const utils        = api.useUtils();

  const images   = achievement.images ?? [];
  const hasMany  = images.length > 1;
  const isOwner  = user?.id === achievement.ownerId;

  const deleteAchievement = api.achievement.delete.useMutation({
    onSuccess: () => {
      toast.success("Achievement deleted");
      void utils.achievement.list.invalidate();
      router.push("/achievements");
    },
    onError: (err) => toast.error(err.message),
  });

  const hasStats =
    achievement.totalMealsServed ??
    achievement.totalKgDistributed ??
    achievement.peopleImpacted;

  return (
    <div className="grid gap-10 lg:grid-cols-3">

      {/* ── Left: Images + story ─────────────────────────────────────────── */}
      <div className="space-y-6 lg:col-span-2">

        {/* Image gallery */}
        {images.length > 0 && (
          <div className="space-y-3">
            <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
              <Image
                src={images[activeIdx]!.url}
                alt={images[activeIdx]?.caption ?? achievement.title}
                fill
                className="object-cover"
                priority
              />
              {hasMany && (
                <>
                  <button
                    onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                    disabled={activeIdx === 0}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white disabled:opacity-30 hover:bg-black/70"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setActiveIdx((i) => Math.min(images.length - 1, i + 1))}
                    disabled={activeIdx === images.length - 1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white disabled:opacity-30 hover:bg-black/70"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {/* Counter */}
                  <div className="absolute bottom-3 right-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white">
                    {activeIdx + 1} / {images.length}
                  </div>
                </>
              )}
              {/* Caption overlay */}
              {images[activeIdx]?.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3">
                  <p className="text-sm text-white">{images[activeIdx]!.caption}</p>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {hasMany && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                      i === activeIdx
                        ? "border-primary"
                        : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    <Image src={img.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Title + description */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-2xl font-bold leading-tight">{achievement.title}</h1>
            {!achievement.isPublished && (
              <Badge variant="outline" className="text-muted-foreground">Draft</Badge>
            )}
          </div>
          <p className="leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {achievement.description}
          </p>
        </div>

        {/* Linked donation */}
        {achievement.donation && (
          <>
            <Separator />
            <div>
              <p className="mb-3 text-sm font-medium">Related donation</p>
              <Link href={`/donations/${achievement.donation.id}`}>
                <div className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-muted/50">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {achievement.donation.images?.[0] ? (
                      <Image
                        src={achievement.donation.images[0].url}
                        alt={achievement.donation.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl">🍱</div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{achievement.donation.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatKg(achievement.donation.quantityKg)} donated
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          </>
        )}
      </div>

      {/* ── Right: Sidebar ────────────────────────────────────────────────── */}
      <div className="space-y-5">

        {/* Impact stats */}
        {hasStats && (
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="mb-4 font-semibold">Impact</p>
            <div className="space-y-3">
              {achievement.totalMealsServed && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100">
                    <UtensilsCrossed className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      {formatNumber(achievement.totalMealsServed)}
                    </p>
                    <p className="text-xs text-muted-foreground">Meals served</p>
                  </div>
                </div>
              )}
              {achievement.totalKgDistributed && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100">
                    <Weight className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      {formatKg(achievement.totalKgDistributed)}
                    </p>
                    <p className="text-xs text-muted-foreground">Food distributed</p>
                  </div>
                </div>
              )}
              {achievement.peopleImpacted && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-100">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">
                      {formatNumber(achievement.peopleImpacted)}
                    </p>
                    <p className="text-xs text-muted-foreground">People impacted</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Posted by */}
        {achievement.owner && (
          <div className="rounded-xl border bg-card p-5">
            <p className="mb-3 text-sm font-medium">Posted by</p>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-medium">
                {achievement.owner.name?.[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-medium">
                  {achievement.owner.name ?? "Organisation"}
                </p>
                {achievement.owner.profile?.city && (
                  <p className="text-xs text-muted-foreground">
                    {achievement.owner.profile.city}
                  </p>
                )}
              </div>
            </div>
            <Button asChild variant="outline" className="mt-3 w-full" size="sm">
              <Link href={`/donors/${achievement.ownerId}`}>
                <User className="mr-1.5 h-3.5 w-3.5" />
                View profile
              </Link>
            </Button>
          </div>
        )}

        {/* Meta */}
        <div className="rounded-xl border bg-card p-5 space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Posted</span>
            <span>{formatDate(achievement.createdAt)}</span>
          </div>
          {achievement.updatedAt !== achievement.createdAt && (
            <div className="flex justify-between text-muted-foreground">
              <span>Updated</span>
              <span>{formatRelative(achievement.updatedAt)}</span>
            </div>
          )}
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div className="flex gap-2">
            <Button asChild variant="outline" className="flex-1" size="sm">
              <Link href={`/dashboard/achievements/${achievement.id}/edit`}>
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </Link>
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete achievement?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete this achievement and all its
                    images. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={() => deleteAchievement.mutate({ id: achievement.id })}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>
    </div>
  );
}