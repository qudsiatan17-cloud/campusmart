import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type TextLinkProps = ComponentProps<typeof Link> & {
  /** Use "night" on black sections so the link stays readable. */
  tone?: "light" | "night";
};

/**
 * Apple's signature "Learn more ›" call to action: blue text, a small chevron,
 * underline on hover. Used instead of a button when the action is secondary.
 */
export function TextLink({ tone = "light", className, children, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        "group inline-flex items-center gap-0.5 text-body underline-offset-4 hover:underline",
        tone === "night" ? "text-link-night" : "text-link",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight
        aria-hidden
        strokeWidth={2}
        className="size-4 transition-transform duration-200 ease-apple group-hover:translate-x-0.5"
      />
    </Link>
  );
}
