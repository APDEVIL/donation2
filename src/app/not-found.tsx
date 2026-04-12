import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      {/* Big emoji */}
      <div className="mb-6 text-8xl">🍱</div>

      {/* Error code */}
      <p className="mb-2 text-sm font-medium uppercase tracking-widest text-muted-foreground">
        404 — Page not found
      </p>

      {/* Headline */}
      <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
        This page went missing
      </h1>

      {/* Description */}
      <p className="mb-8 max-w-sm text-muted-foreground">
        The page you are looking for does not exist, was moved, or has expired —
        just like food left out too long.
      </p>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/">Back to {APP_NAME}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/donations">Browse donations</Link>
        </Button>
      </div>
    </div>
  );
}