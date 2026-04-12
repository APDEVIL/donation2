import Link from "next/link";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { ArrowRight, HeartHandshake } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b bg-gradient-to-b from-primary/5 via-background to-background">
      {/* Background decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -left-32 bottom-0 h-[400px] w-[400px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:py-28 lg:py-36">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
          <HeartHandshake className="h-4 w-4 text-primary" />
          Connecting donors with communities
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Turn surplus food into{" "}
          <span className="text-primary">real impact</span>
        </h1>

        {/* Sub-headline */}
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
          {APP_NAME} connects food donors with distribution centres to reduce
          waste, feed communities, and build a more sustainable future — one
          meal at a time.
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/sign-up">
              Start donating
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/events">Find events near me</Link>
          </Button>
        </div>

        {/* Social proof numbers */}
        <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
          {[
            { emoji: "🍱", text: "Zero food waste goal" },
            { emoji: "🤝", text: "Verified distribution owners" },
            { emoji: "📍", text: "10+ cities across India" },
          ].map(({ emoji, text }) => (
            <span key={text} className="flex items-center gap-1.5">
              {emoji} {text}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}