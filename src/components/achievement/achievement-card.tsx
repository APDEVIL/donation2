"use client";

import Link from "next/link";
import Image from "next/image";
import { Users, Weight, UtensilsCrossed, Quote } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatNumber, formatKg, formatRelative, truncate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { AchievementListItem } from "@/types";

interface AchievementCardProps {
  achievement: AchievementListItem;
  className?:  string;
}

export function AchievementCard({ achievement, className }: AchievementCardProps) {
  const primaryImage = achievement.images?.find((i) => i.isPrimary) ?? achievement.images?.[0];
  const hasStats     = achievement.totalMealsServed ??
                       achievement.totalKgDistributed ??
                       achievement.peopleImpacted;

  return (
    <Link href={`/achievements/${achievement.id}`}>
      <Card className={cn(
        "group overflow-hidden transition-shadow hover:shadow-md",
        className,
      )}>
        {/* Primary image */}
        <div className="relative h-52 w-full overflow-hidden bg-muted">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={achievement.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl">🏆</div>
          )}
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          {/* Title on image */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="line-clamp-2 text-sm font-semibold text-white">
              {achievement.title}
            </h3>
          </div>
        </div>

        <CardContent className="p-4">
          {/* Description excerpt */}
          <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
            {truncate(achievement.description, 120)}
          </p>

          {/* Stats row */}
          {hasStats && (
            <div className="flex flex-wrap gap-3">
              {achievement.totalMealsServed && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <UtensilsCrossed className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                  <span>{formatNumber(achievement.totalMealsServed)} meals</span>
                </div>
              )}
              {achievement.totalKgDistributed && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Weight className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                  <span>{formatKg(achievement.totalKgDistributed)}</span>
                </div>
              )}
              {achievement.peopleImpacted && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Users className="h-3.5 w-3.5 shrink-0 text-green-500" />
                  <span>{formatNumber(achievement.peopleImpacted)} people</span>
                </div>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t px-4 py-3">
          <div className="flex w-full items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {achievement.owner?.name ?? "Organisation"}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatRelative(achievement.createdAt)}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}