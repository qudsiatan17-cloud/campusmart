import Image from "next/image";
import Link from "next/link";

import { toggleWishlistAction } from "@/app/(shop)/products/[id]/actions";
import type { ProductCard } from "@/db/queries";
import { stockText } from "@/lib/catalog";

export type Product = ProductCard;
export { stockText };

/** Whole rupees for shoppers; order pages keep exact amounts. */
export const rupees = (cents: number) =>
  "Rs " + Math.round(cents / 100).toLocaleString("en-PK");

/** Seed titles end in "#307"; shoppers should not see that. */
export const cleanTitle = (title: string) => title.replace(/\s*#\d+$/, "");

const ratios = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[5/6]", "aspect-[4/5]"];
const ratioFor = (id: string) =>
  ratios[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % ratios.length];

const crops = ["object-left-top", "object-center", "object-right-top", "object-left-bottom", "object-right-bottom", "object-top"];
const cropFor = (id: string) => crops[[...id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 997, 7) % crops.length];

export function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) {
    return (
      <p className="py-16 text-center text-ink-muted">
        Nothing matches.{" "}
        <Link href="/products" className="text-link underline">
          Clear the search
        </Link>
      </p>
    );
  }

  return (
    <ul className="columns-2 gap-4 md:columns-3 lg:columns-5">
      {items.map((p, i) => (
        <li key={p.id} className="relative mb-6 break-inside-avoid">
          <Link href={"/products/" + p.id} className="group block">
            <div className={"relative overflow-hidden rounded-tile bg-canvas-alt " + ratioFor(p.id)}>
              <Image
                src={p.image}
                alt={cleanTitle(p.title)}
                fill
                priority={i < 4}
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                className={"object-cover transition-transform group-hover:scale-105 " + cropFor(p.id)}
              />
              {p.stock <= 3 && (
                <span className="absolute bottom-2 left-2 rounded-pill bg-white px-3 py-1 text-caption text-ink">
                  {stockText(p.stock)}
                </span>
              )}
            </div>
            <p className="mt-2 font-semibold">{rupees(p.price)}</p>
            <p className="text-callout">{cleanTitle(p.title)}</p>
            <p className="text-caption text-ink-muted">{p.vendor}</p>
          </Link>
          <form action={toggleWishlistAction} className="absolute right-2 top-2">
            <input type="hidden" name="productId" value={p.id} />
            <button
              aria-label={"Save " + cleanTitle(p.title) + " to wishlist"}
              className="grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow hover:text-accent"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" />
              </svg>
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
