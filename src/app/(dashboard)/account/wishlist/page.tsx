import Image from "next/image";
import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { productImages, products, vendors, wishlistItems } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { formatRupees } from "@/lib/validation";
import { removeWishlistAction } from "../actions";

export const metadata = { title: "Wishlist" };
export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const user = await requireRole("buyer");
  const { saved } = await searchParams;

  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      priceCents: products.priceCents,
      stock: products.stock,
      status: products.status,
      vendor: vendors.name,
    })
    .from(wishlistItems)
    .innerJoin(products, eq(products.id, wishlistItems.productId))
    .innerJoin(vendors, eq(vendors.id, products.vendorId))
    .where(eq(wishlistItems.userId, user.id));

  const imageRows = rows.length
    ? await db
        .select({ productId: productImages.productId, url: productImages.url })
        .from(productImages)
        .where(inArray(productImages.productId, rows.map((r) => r.id)))
        .orderBy(asc(productImages.position))
    : [];
  const firstImage = new Map<string, string>();
  for (const img of imageRows) {
    if (!firstImage.has(img.productId)) firstImage.set(img.productId, img.url);
  }

  return (
    <>
      <h1 className="text-headline">Wishlist</h1>
      {saved && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          Removed from your wishlist.
        </p>
      )}
      {!rows.length ? (
        <p className="mt-6 text-ink-muted">
          No saved items yet.{" "}
          <Link href="/products" className="text-link underline">
            Explore listings
          </Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-4 rounded-tile bg-canvas-alt p-4"
            >
              <div className="relative h-16 w-16 overflow-hidden rounded-tile bg-white">
                <Image
                  src={firstImage.get(p.id) ?? "/products/books-library.jpg"}
                  alt={p.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{p.title}</p>
                <p className="text-caption text-ink-muted">
                  {p.vendor} · {formatRupees(p.priceCents)} · stock {p.stock}
                </p>
              </div>
              <Link
                href={"/products/" + p.id}
                className="rounded-pill bg-white px-4 py-2 text-callout"
              >
                View
              </Link>
              <form action={removeWishlistAction}>
                <input type="hidden" name="productId" value={p.id} />
                <button className="rounded-pill bg-white px-4 py-2 text-callout">
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
