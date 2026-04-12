"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Eye, MoreVertical, PowerOff } from "lucide-react";
import { api } from "@/trpc/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatScheduled, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function MyEventsList() {
  const utils = api.useUtils();

  const { data: events = [], isLoading } = api.distribution.myEvents.useQuery();

  const deactivate = api.distribution.deactivateEvent.useMutation({
    onSuccess: () => {
      toast.success("Event deactivated");
      void utils.distribution.myEvents.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed text-muted-foreground">
        <span className="text-4xl">📦</span>
        <p className="text-sm">No events yet</p>
        <Button asChild size="sm">
          <Link href="/dashboard/events/new">Create your first event</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => {
        const isPast = new Date(event.scheduledAt) < new Date();

        return (
          <div
            key={event.id}
            className={cn(
              "flex items-center gap-4 rounded-xl border bg-card p-4",
              !event.isActive && "opacity-60",
            )}
          >
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-medium">{event.title}</p>
                {event.isActive && !isPast
                  ? <Badge className="bg-green-600 hover:bg-green-600 text-white text-xs">Active</Badge>
                  : <Badge variant="secondary" className="text-xs">
                      {!event.isActive ? "Closed" : "Past"}
                    </Badge>
                }
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span>{formatScheduled(event.scheduledAt)}</span>
                <span>{event.location}, {event.city}</span>
                <span>{event.claims?.length ?? 0} claims</span>
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/events/${event.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View & manage claims
                  </Link>
                </DropdownMenuItem>
                {event.isActive && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/events/${event.id}/edit`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit event
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => deactivate.mutate({ id: event.id })}
                    >
                      <PowerOff className="mr-2 h-4 w-4" />
                      Deactivate
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      })}
    </div>
  );
}