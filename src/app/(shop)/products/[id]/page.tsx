import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductGrid, cleanTitle, rupees } from "@/components/shop/catalog";
import { LiveStock } from "@/components/shop/live-stock";
import { ProductFeedback } from "@/components/shop/product-feedback";
import { ProductReviews } from "@/components/shop/product-reviews";
import { QuantityPicker } from "@/components/shop/quantity-picker";
import {
  getProductById,
  getProducts,
  getStaticProductIds,
} from "@/db/queries";
import {
  postReviewAction,
  reserveProductAction,
  toggleWishlistAction,
} from "./actions";

// ISR + on-demand (M2.2): static shell, 60 s revalidate, tag invalidation
// on vendor edit/publish. Live stock is CSR; reviews stream in Suspense.
export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const rows = await getStaticProductIds();
  return rows.map((row) => ({ id: row.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Product not found" };
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const related = await getProducts({
    category: product.category,
    limit: 6,
    sort: "newest",
  });
  const relatedProducts = related.items.filter((item) => item.id !== id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.image,
    sku: product.id,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: (product.price / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: product.vendor },
    },
  };
  const safeJsonLd = JSON.stringify(jsonLd)
    .split("<")
    .join(String.fromCharCode(92) + "u003c");

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:px-8 md:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
      <Suspense fallback={null}>
        <ProductFeedback />
      </Suspense>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-card bg-canvas-alt md:sticky md:top-28 md:self-start">
          <Image
            src={product.image}
            alt={cleanTitle(product.title)}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        <div>
          <h1 className="text-headline">{cleanTitle(product.title)}</h1>
          <p className="mt-3 text-title tabular-nums">{rupees(product.price)}</p>
          <p className="mt-2 text-ink-muted">
            Sold by{" "}
            <Link href={"/vendors/" + product.vendorSlug} className="underline">
              {product.vendor}
            </Link>
            .{" "}
            <LiveStock productId={product.id} initialStock={product.stock} />
          </p>
          <p className="mt-5 leading-7">{product.description}</p>
          <dl className="mt-6 divide-y divide-hairline-soft rounded-tile bg-canvas-alt px-5 text-callout">
            <div className="flex justify-between py-3"><dt className="text-ink-muted">Category</dt><dd className="capitalize">{product.category.replace(/-/g, " ")}</dd></div>
            <div className="flex justify-between py-3"><dt className="text-ink-muted">Seller</dt><dd><Link href={"/vendors/" + product.vendorSlug} className="underline">{product.vendor}</Link></dd></div>
            <div className="flex justify-between py-3"><dt className="text-ink-muted">Listing code</dt><dd>{product.id}</dd></div>
          </dl>
          <ul className="mt-4 grid gap-2 text-callout text-ink-muted sm:grid-cols-3">
            <li className="rounded-tile bg-success-bg px-4 py-3 text-success">Live stock, updated instantly</li>
            <li className="rounded-tile bg-canvas-alt px-4 py-3">Campus pickup, pay the vendor directly</li>
            <li className="rounded-tile bg-canvas-alt px-4 py-3"><Link href="/help/orders/reserving" className="underline">How reserving works</Link></li>
          </ul>

          {product.stock > 0 ? (
            <form
              action={reserveProductAction}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <input type="hidden" name="productId" value={product.id} />
              <QuantityPicker max={product.stock} />
              <button
                type="submit"
                className="inline-flex h-12 items-center rounded-pill bg-accent px-8 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
              >
                Reserve now
              </button>
            </form>
          ) : (
            <p className="mt-6 text-ink-muted">Currently unavailable.</p>
          )}

          <form action={toggleWishlistAction} className="mt-4">
            <input type="hidden" name="productId" value={product.id} />
            <button className="inline-flex items-center gap-2 rounded-pill bg-canvas-alt px-5 py-2"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z" /></svg>Save to wishlist</button>
          </form>
        </div>
      </div>

      <Suspense
        fallback={
          <section className="mt-14">
            <h2 className="mb-5 text-title">Reviews</h2>
            <div aria-busy="true" className="space-y-3"><div className="h-4 w-2/3 animate-pulse rounded bg-hairline-soft" /><div className="h-4 w-1/2 animate-pulse rounded bg-hairline-soft" /><div className="h-4 w-3/5 animate-pulse rounded bg-hairline-soft" /></div>
          </section>
        }
      >
        <ProductReviews productId={product.id} />
      </Suspense>

      <details className="mt-10 max-w-2xl"><summary className="cursor-pointer text-title">Write a review</summary>
        <p className="mt-1 text-caption text-ink-muted">
          Only buyers whose order for this product is completed can review it.
        </p>
        <form action={postReviewAction} className="mt-4 space-y-3">
          <input type="hidden" name="productId" value={product.id} />
          <label className="block text-callout">
            Rating
            <select
              name="rating"
              required
              defaultValue="5"
              className="mt-1 h-11 w-full rounded-field border border-edge px-3"
            >
              <option value="5">5 - excellent</option>
              <option value="4">4 - good</option>
              <option value="3">3 - okay</option>
              <option value="2">2 - poor</option>
              <option value="1">1 - bad</option>
            </select>
          </label>
          <label className="block text-callout">
            Review
            <textarea
              name="body"
              required
              minLength={3}
              maxLength={2000}
              rows={3}
              className="mt-1 w-full rounded-field border border-edge px-3 py-2"
            />
          </label>
          <button className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
            Post review
          </button>
        </form></details>

      <h2 className="mb-5 mt-14 text-title">More like this</h2>
      <ProductGrid items={relatedProducts} />
    </main>
  );
}
