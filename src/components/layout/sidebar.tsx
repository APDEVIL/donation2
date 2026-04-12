"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, PackagePlus, CalendarRange,
  Trophy, ClipboardList, Bell, BarChart2, Settings,
} from "lucide-react";
import { useRole } from "@/hooks/use-role";
import { useNotifications } from "@/hooks/use-notifications";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const DONOR_LINKS = [
  { href: "/dashboard",               label: "Overview",      icon: LayoutDashboard },
  { href: "/dashboard/donations",     label: "My Donations",  icon: PackagePlus     },
  { href: "/dashboard/claims",        label: "My Claims",     icon: ClipboardList   },
  { href: "/dashboard/impact",        label: "My Impact",     icon: BarChart2       },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell            },
  { href: "/dashboard/settings",      label: "Settings",      icon: Settings        },
];

const OWNER_LINKS = [
  { href: "/dashboard",               label: "Overview",      icon: LayoutDashboard },
  { href: "/dashboard/donations",     label: "Donations",     icon: PackagePlus     }, // ✅ added
  { href: "/dashboard/events",        label: "My Events",     icon: CalendarRange   },
  { href: "/dashboard/achievements",  label: "Achievements",  icon: Trophy          },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell            },
  { href: "/dashboard/settings",      label: "Settings",      icon: Settings        },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isDonor, isOwner } = useRole();
  const { unreadCount } = useNotifications();

  const links = isOwner ? OWNER_LINKS : DONOR_LINKS;

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r bg-card lg:flex">
      <nav className="flex flex-col gap-0.5 p-3 pt-6">
        {links.map(({ href, label, icon: Icon }) => {
          const isNotif  = href.includes("notification");
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {isNotif && unreadCount > 0 && (
                <Badge variant="destructive" className="ml-auto h-5 min-w-5 px-1 text-xs">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}