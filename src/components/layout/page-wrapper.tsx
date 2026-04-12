import { cn } from "@/lib/utils";

interface PageWrapperProps {
  children:  React.ReactNode;
  className?: string;
  narrow?:    boolean;   // max-w-3xl instead of max-w-7xl
}

export function PageWrapper({ children, className, narrow }: PageWrapperProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full px-4 py-8",
        narrow ? "max-w-3xl" : "max-w-7xl",
        className,
      )}
    >
      {children}
    </main>
  );
}