import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardTone = "light" | "gray" | "dark";

const tones: Record<CardTone, string> = {
  light: "bg-canvas text-ink shadow-tile",
  gray: "bg-canvas-alt text-ink",
  // `tone-night` switches the focus ring to the lighter blue (see globals.css).
  dark: "tone-night bg-night-raised text-night-ink",
};

const sizes = {
  md: "rounded-tile p-6", // 18px radius — product tiles, list cards
  lg: "rounded-card p-8 md:p-12", // 28px radius — feature cards
} as const;

type CardProps = HTMLAttributes<HTMLElement> & {
  tone?: CardTone;
  size?: keyof typeof sizes;
  /** Adds the Apple-style hover lift. Use for cards that are (or contain) a link. */
  interactive?: boolean;
  /** Which HTML element to render, e.g. "article" for a product card or "li" inside a list. */
  as?: "div" | "article" | "section" | "li" | "aside";
};

/** Flat, rounded surface. Apple tiles have no border — contrast comes from the background colour. */
export function Card({
  tone = "gray",
  size = "md",
  interactive = false,
  as: Tag = "div",
  className,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        tones[tone],
        sizes[size],
        interactive &&
          "transition-[box-shadow,transform] duration-300 ease-apple hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
      {...props}
    />
  );
}
