"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { APP_NAME } from "@/lib/constants";
import { useSession } from "@/hooks/use-session";
import { UserAvatarMenu } from "@/components/auth/use-avatar-menu";
import { NotificationBell } from "@/components/notification/notification-bell";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const PUBLIC_LINKS = [
  { href: "/donations",    label: "Donations"    },
  { href: "/events",       label: "Events"       },
  { href: "/achievements", label: "Achievements" },
  { href: "/leaderboard",  label: "Leaderboard"  },
];

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          🍱 {APP_NAME}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {PUBLIC_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                pathname.startsWith(href)
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-2">
          {!isLoading && (
            isAuthenticated ? (
              <>
                <NotificationBell />
                <Button asChild variant="outline" size="sm" className="hidden md:flex">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
                <UserAvatarMenu />
              </>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Button asChild variant="ghost" size="sm">
                  <Link href="/sign-in">Sign in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/sign-up">Get started</Link>
                </Button>
              </div>
            )
          )}

          {/* Mobile hamburger */}
          <button
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t bg-background px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-1 pt-3">
            {PUBLIC_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent",
                  pathname.startsWith(href) ? "bg-accent font-medium" : "text-muted-foreground",
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Separator className="my-3" />
          {isAuthenticated ? (
            <Button asChild className="w-full" size="sm">
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                Dashboard
              </Link>
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/sign-in" onClick={() => setMobileOpen(false)}>Sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/sign-up" onClick={() => setMobileOpen(false)}>Get started</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}