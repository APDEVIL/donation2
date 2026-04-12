"use client";

import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { Pencil, Trash2, Eye, MoreVertical, Globe, EyeOff } from "lucide-react";
import { api } from "@/trpc/react";
import { Badge } from "@/components/ui/badge";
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
import { formatRelative } from "@/lib/utils";
import { useState } from "react";

export function MyAchievementsList() {
  const utils = api.useUtils();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: achievements = [], isLoading } =
    api.achievement.myAchievements.useQuery();

  const deleteMutation = api.achievement.delete.useMutation({
    onSuccess: () => {
      toast.success("Achievement deleted");
      void utils.achievement.myAchievements.invalidate();
      setDeleteId(null);
    },
    onError: (err) => toast.error(err.message),
  });

  const updateMutation = api.achievement.update.useMutation({
    onSuccess: () => {
      toast.success("Achievement updated");
      void utils.achievement.myAchievements.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (achievements.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">🏆</span>
        <p className="text-sm">No achievements yet</p>
        <Button asChild size="sm">
          <Link href="/dashboard/achievements/new">Post your first achievement</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {achievements.map((achievement) => {
          const primaryImage =
            achievement.images?.find((i) => i.isPrimary) ??
            achievement.images?.[0];

          return (
            <div
              key={achievement.id}
              className="flex items-center gap-4 rounded-xl border bg-card p-4"
            >
              {/* Thumbnail */}
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {primaryImage ? (
                  <Image
                    src={primaryImage.url}
                    alt={achievement.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl">🏆</div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium">{achievement.title}</p>
                  {achievement.isPublished ? (
                    <Badge variant="outline" className="text-green-600 border-green-200 text-xs">
                      Published
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground text-xs">
                      Draft
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatRelative(achievement.createdAt)}
                  {achievement.peopleImpacted &&
                    ` · ${achievement.peopleImpacted} people impacted`}
                </p>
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
                    <Link href={`/achievements/${achievement.id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View public page
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/dashboard/achievements/${achievement.id}/edit`}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      updateMutation.mutate({
                        id: achievement.id,
                        isPublished: !achievement.isPublished,
                      })
                    }
                  >
                    {achievement.isPublished ? (
                      <><EyeOff className="mr-2 h-4 w-4" />Unpublish</>
                    ) : (
                      <><Globe className="mr-2 h-4 w-4" />Publish</>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => setDeleteId(achievement.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete achievement?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this achievement and all its images.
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