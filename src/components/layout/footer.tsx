import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm font-medium">🍱 {APP_NAME}</p>
          <p className="text-xs text-muted-foreground">
            Connecting donors with those who need it most
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link href="/donations"    className="hover:text-foreground">Donations</Link>
            <Link href="/events"       className="hover:text-foreground">Events</Link>
            <Link href="/achievements" className="hover:text-foreground">Achievements</Link>
            <Link href="/leaderboard"  className="hover:text-foreground">Leaderboard</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}