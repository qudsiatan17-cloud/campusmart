import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Apple-style buttons: fully rounded pills, 17px label, one blue accent.
 *   primary   — the main action on a screen (filled blue)
 *   secondary — outlined blue pill, fills on hover ("Learn more" in Apple's hero)
 *   neutral   — quiet grey fill for low-emphasis actions
 *   inverse   — white pill for use on black sections
 *   danger    — destructive actions (delete, suspend)
 *
 * `buttonStyles()` returns the class string so the SAME look can be applied to a <button>
 * (Button) or to a navigation link (ButtonLink) without duplicating CSS.
 */
export type ButtonVariant = "primary" | "secondary" | "neutral" | "inverse" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-pill " +
  "transition-colors duration-200 ease-apple " +
  "disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover active:bg-accent-press",
  secondary:
    "border border-accent text-link hover:bg-accent hover:text-white active:bg-accent-press active:text-white",
  neutral: "bg-hairline-soft text-ink hover:bg-hairline active:bg-hairline",
  inverse: "bg-white text-ink hover:bg-night-ink active:bg-hairline",
  danger: "bg-danger text-white hover:bg-[#b80012] active:bg-[#a00010]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-4 text-callout",
  md: "h-11 px-5 text-body",
  lg: "h-13 px-7 text-body",
};

type StyleOptions = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

export function buttonStyles({ variant = "primary", size = "md", className }: StyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & Omit<StyleOptions, "className">;

/** A real <button>. Defaults to type="button" so it never submits a form by accident. */
export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & Omit<StyleOptions, "className">;

/** A next/link that looks like a button — use it for navigation (it is an <a>, not a <button>). */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonStyles({ variant, size, className })} {...props} />;
}
