import Link from "next/link";
import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { products, reviews, users, vendors } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { formatRupees } from "@/lib/validation";
import { removeListingAction, removeReviewAction } from "../actions";

export const metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

/**
 * Moderation queue: latest reviews and listings, with remove actions.
 * Removing a listing unpublishes it (order history is preserved).
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireRole("admin");
  const { saved, error } = await searchParams;

  const [latestReviews, latestListings] = await Promise.all([
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        body: reviews.body,
        createdAt: reviews.createdAt,
        reviewer: users.name,
        productId: products.id,
        productTitle: products.title,
      })
      .from(reviews)
      .innerJoin(users, eq(users.id, reviews.userId))
      .innerJoin(products, eq(products.id, reviews.productId))
      .orderBy(desc(reviews.createdAt))
      .limit(30),
    db
      .select({
        id: products.id,
        title: products.title,
        priceCents: products.priceCents,
        status: products.status,
        vendor: vendors.name,
      })
      .from(products)
      .innerJoin(vendors, eq(vendors.id, products.vendorId))
      .orderBy(desc(products.createdAt))
      .limit(30),
  ]);

  return (
    <>
      <h1 className="text-headline">Reports and moderation</h1>
      {saved && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          {saved === "review" ? "Review removed." : "Listing removed from the catalogue."}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          That moderation action was not valid.
        </p>
      )}

      <h2 className="mb-4 mt-8 text-title">Latest reviews</h2>
      <ul className="space-y-3">
        {latestReviews.map((r) => (
          <li key={r.id} className="rounded-tile bg-canvas-alt p-4">
            <p className="font-semibold">
              {r.rating}/5 by {r.reviewer} on{" "}
              <Link href={"/products/" + r.productId} className="text-link underline">
                {r.productTitle}
              </Link>
            </p>
            <p className="mt-1 text-callout">{r.body}</p>
            <form action={removeReviewAction} className="mt-2">
              <input type="hidden" name="reviewId" value={r.id} />
              <button className="rounded-pill bg-white px-4 py-2 text-callout">
                Remove review
              </button>
            </form>
          </li>
        ))}
      </ul>

      <h2 className="mb-4 mt-10 text-title">Latest listings</h2>
      <ul className="space-y-3">
        {latestListings.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center gap-3 rounded-tile bg-canvas-alt p-4"
          >
            <div className="min-w-48 flex-1">
              <p className="font-semibold">{p.title}</p>
              <p className="text-caption text-ink-muted">
                {p.vendor} · {formatRupees(p.priceCents)} · {p.status}
              </p>
            </div>
            <Link
              href={"/products/" + p.id}
              className="rounded-pill bg-white px-4 py-2 text-callout"
            >
              View
            </Link>
            {p.status === "published" && (
              <form action={removeListingAction}>
                <input type="hidden" name="productId" value={p.id} />
                <button className="inline-flex h-11 items-center rounded-pill bg-accent px-5 text-callout font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
                  Remove listing
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
