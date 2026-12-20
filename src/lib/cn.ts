import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * `cn()` joins class names (clsx) and resolves Tailwind conflicts (tailwind-merge),
 * so a component can set defaults and the caller can override them:
 *   cn("px-4 text-body", props.className)
 *
 * tailwind-merge only knows Tailwind's built-in names. Our design tokens (text-headline,
 * rounded-tile, shadow-lift …) are registered here, otherwise `text-headline` would be
 * mistaken for a text COLOUR and wrongly removed when combined with `text-ink`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display",
            "hero",
            "headline",
            "title",
            "subtitle",
            "lead",
            "body",
            "callout",
            "caption",
          ],
        },
      ],
      rounded: [{ rounded: ["field", "tile", "card", "pill"] }],
      shadow: [{ shadow: ["tile", "lift"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
