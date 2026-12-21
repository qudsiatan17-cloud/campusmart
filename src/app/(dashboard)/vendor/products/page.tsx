import Image from "next/image";
import Link from "next/link";
import { asc, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { formatRupees } from "@/lib/validation";
import { requireVendor } from "@/lib/vendor";
import {
  deleteProductAction,
  publishNowAction,
} from "../actions";

export const metadata = { title: "Your products" };
export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  saved: "Saved. The public catalogue has been revalidated.",
  published: "Published now. The catalogue shows the latest price immediately.",
  image: "Product saved, but an image was rejected (type, size or count).",
  "vendor-not-approved": "Your store must be approved before you add products.",
  "not-yours": "That product does not belong to your store.",
  "has-orders-unpublished":
    "That product has order history, so it was unpublished instead of deleted.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { vendor } = await requireVendor();
  const { saved, error } = await searchParams;
  const notice = saved ? MESSAGES[saved] ?? MESSAGES.saved : error ? MESSAGES[error] : null;

  if (!vendor) {
    return (
      <>
        <h1 className="text-headline">Your products</h1>
        <p className="mt-3 text-ink-muted">
          Create your vendor profile first.{" "}
          <Link href="/vendor/profile" className="text-link underline">
            Vendor profile
          </Link>
        </p>
      </>
    );
  }

  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      priceCents: products.priceCents,
      stock: products.stock,
      status: products.status,
      updatedAt: products.updatedAt,
    })
    .from(products)
    .where(eq(products.vendorId, vendor.id))
    .orderBy(desc(products.updatedAt))
    .limit(100);

  // One batched image query for the whole list (no N+1, M4.1).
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-headline">Your products</h1>
        <Link
          href="/vendor/products/new"
          className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
        >
          New product
        </Link>
      </div>

      {notice && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          {notice}
        </p>
      )}

      {!rows.length ? (
        <p className="mt-6 text-ink-muted">No products yet.</p>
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
                  {formatRupees(p.priceCents)} · stock {p.stock} · {p.status}
                </p>
              </div>
              <Link
                href={"/products/" + p.id}
                className="rounded-pill bg-white px-4 py-2 text-callout"
              >
                View
              </Link>
              <Link
                href={"/vendor/products/" + p.id + "/edit"}
                className="rounded-pill bg-white px-4 py-2 text-callout"
              >
                Edit
              </Link>
              <form action={publishNowAction}>
                <input type="hidden" name="productId" value={p.id} />
                <button className="inline-flex h-11 items-center rounded-pill bg-accent px-5 text-callout font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
                  Publish now
                </button>
              </form>
              <form action={deleteProductAction}>
                <input type="hidden" name="productId" value={p.id} />
                <button className="rounded-pill bg-white px-4 py-2 text-callout">
                  Delete
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
