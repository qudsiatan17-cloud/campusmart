import Link from "next/link";

import { ProductGrid } from "@/components/shop/catalog";
import { Filters } from "./_filters";
import { getCategories, getProducts } from "@/db/queries";

export const metadata = { title: "All listings" };
// ISR + on-demand (M2.2): cached for 60 s, invalidated by tag on publish.
export const revalidate = 60;

type Query = Partial<
  Record<"q" | "category" | "min" | "max" | "sort" | "cursor", string>
>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const { q = "", category, min, max, sort, cursor } = query;

  const [result, categories] = await Promise.all([
    getProducts({ q, category, min, max, sort, cursor, limit: 20 }),
    getCategories(),
  ]);
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (min) params.set("min", min);
  if (max) params.set("max", max);
  if (sort) params.set("sort", sort);

  const nextHref = new URLSearchParams(params);
  if (result.nextCursor) nextHref.set("cursor", result.nextCursor);

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
      <h1 className="text-headline">All listings</h1>

      <Filters key={JSON.stringify(query)} q={q} category={category} min={min} max={max} sort={sort} categories={categories} />

      <ProductGrid items={result.items} />

      {result.hasMore && result.nextCursor && (
        <nav aria-label="Pagination" className="mt-8 flex justify-center gap-4">
          <Link
            href={"/products?" + nextHref.toString()}
            className="rounded-pill bg-accent px-5 py-2 text-white"
          >
            Load next page
          </Link>
        </nav>
      )}
      {cursor && (
        <nav className="mt-5 text-center">
          <Link
            href={"/products?" + params.toString()}
            className="text-link underline"
          >
            Back to first page
          </Link>
        </nav>
      )}
    </main>
  );
}
