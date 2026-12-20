import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Placeholder block for loading.tsx files (M1.5 asks for skeleton UI, not a bare spinner).
 * It is hidden from screen readers; the surrounding loading.tsx announces "Loading…" once.
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-field bg-hairline-soft motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}
