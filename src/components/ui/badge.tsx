import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "blue" | "success" | "warning" | "danger" | "dark";

/** Every text/background pair below is ≥ 4.5:1 (WCAG AA) — checked on the /styleguide page. */
const tones: Record<BadgeTone, string> = {
  neutral: "bg-canvas-alt text-ink-muted",
  blue: "bg-info-bg text-link",
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  danger: "bg-danger-bg text-danger",
  dark: "bg-night text-white",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone;
  /** Small status dot before the label (order / vendor status). */
  dot?: boolean;
};

/** Small pill for statuses: vendor pending/approved/suspended, order reserved/confirmed/… */
export function Badge({ tone = "neutral", dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-caption font-medium",
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
