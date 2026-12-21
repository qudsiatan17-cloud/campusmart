import Image from "next/image";
import Link from "next/link";
import { toggleWishlistAction } from "@/app/(shop)/products/[id]/actions";
import type { ProductCard } from "@/db/queries";
import { stockText } from "@/lib/catalog";
import { formatRupees } from "@/lib/validation";
export type Product = ProductCard;
export { stockText };
export const rupees = formatRupees;
export const cleanTitle = (title: string) => title.replace(/\s*#\d+$/, "");
export function ProductGrid({ items }: { items: Product[] }) {
  if (!items.length) return (
    <div className="py-16 text-center">
      <p className="text-title">No listings match</p>
      <p className="mx-auto mt-2 max-w-md text-ink-muted">Try a different search, category or price range — new listings arrive every day.</p>
      <Link href="/products" className="mt-5 inline-flex h-11 items-center rounded-pill bg-accent px-5 text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Browse all listings</Link>
    </div>);
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p, i) => (
        <li key={p.id} className="relative">
          <Link href={"/products/" + p.id} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-tile bg-canvas-alt">
              <Image src={p.image} alt="" fill priority={i < 4} sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover object-center transition-transform duration-300 group-hover:scale-105" />
              <span className="absolute bottom-2 left-2 rounded-pill bg-white/95 px-3 py-1 text-caption font-medium text-ink">{stockText(p.stock)}</span>
            </div>
            <p className="mt-3 line-clamp-2 min-h-10 text-callout font-medium leading-5">{cleanTitle(p.title)}</p>
            <p className="mt-1 font-semibold tabular-nums">{rupees(p.price)}</p>
            <p className="mt-0.5 truncate text-callout text-ink-muted">{p.vendor}</p>
          </Link>
          <form action={toggleWishlistAction} className="absolute right-2 top-2">
            <input type="hidden" name="productId" value={p.id} />
            <button aria-label={"Save " + cleanTitle(p.title) + " to wishlist"} className="grid size-11 place-items-center rounded-full bg-white/95 text-ink shadow transition-colors hover:text-accent active:bg-canvas-alt">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            </button>
          </form>
        </li>))}
    </ul>);
}
