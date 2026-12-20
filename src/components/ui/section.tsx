import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------------------------------------------------------------- Container */

const widths = {
  narrow: "max-w-[980px]", // Apple's classic reading / content width
  default: "max-w-[1200px]", // catalogue grids, dashboards
  wide: "max-w-[1440px]", // full-bleed hero media
} as const;

type ContainerProps = HTMLAttributes<HTMLDivElement> & { size?: keyof typeof widths };

/** Centres content and gives it a consistent horizontal gutter (20px phone, 24px up). */
export function Container({ size = "default", className, ...props }: ContainerProps) {
  return <div className={cn("mx-auto w-full px-5 sm:px-6", widths[size], className)} {...props} />;
}

/* ------------------------------------------------------------------ Section */

export type SectionTone = "light" | "gray" | "dark";

const tones: Record<SectionTone, string> = {
  light: "bg-canvas text-ink",
  gray: "bg-canvas-alt text-ink",
  dark: "tone-night bg-night text-night-ink",
};

const spacings = {
  sm: "py-10 md:py-14",
  md: "py-14 md:py-20",
  lg: "py-20 md:py-28", // Apple's generous vertical rhythm
} as const;

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: SectionTone;
  spacing?: keyof typeof spacings;
};

/** Full-width band. Alternating white / grey / black bands are what gives Apple pages their rhythm. */
export function Section({ tone = "light", spacing = "md", className, ...props }: SectionProps) {
  return <section className={cn(tones[tone], spacings[spacing], className)} {...props} />;
}

/* ------------------------------------------------------------ SectionHeader */

type SectionHeaderProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  /** 1 renders an <h1>; 2 renders an <h2>. Semantics only — size is chosen with `size`. */
  level?: 1 | 2;
  /** Visual size. Defaults to "hero" for an h1 and "headline" for an h2. */
  size?: "display" | "hero" | "headline";
  align?: "left" | "center";
  tone?: SectionTone;
  className?: string;
};

const headingSizes = {
  display: "text-display",
  hero: "text-hero",
  headline: "text-headline",
} as const;

/** Eyebrow + big headline + lead paragraph — the standard opening of every Apple section. */
export function SectionHeader({
  eyebrow,
  title,
  description,
  level = 2,
  size = level === 1 ? "hero" : "headline",
  align = "left",
  tone = "light",
  className,
}: SectionHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  const dark = tone === "dark";
  return (
    <header
      className={cn(
        size === "display" ? "max-w-4xl" : "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className={cn("mb-2 text-subtitle", dark ? "text-night-muted" : "text-ink-muted")}>
          {eyebrow}
        </p>
      )}
      <Heading className={headingSizes[size]}>{title}</Heading>
      {description && (
        <p className={cn("mt-4 text-lead", dark ? "text-night-muted" : "text-ink-muted")}>
          {description}
        </p>
      )}
    </header>
  );
}
