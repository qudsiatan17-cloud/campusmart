import Link from "next/link";

import { ProductGrid } from "@/components/shop/catalog";
import { getCategories, getHomeProducts } from "@/db/queries";

// ISR (M2.2): the home page is regenerated at most every 60 seconds and
// immediately when a vendor publishes (tag "products").
export const revalidate = 60;

export default async function Home() {
  const [products, categories] = await Promise.all([
    getHomeProducts(),
    getCategories(),
  ]);
  const topCategories = categories.filter((c) => c.parentId === null);

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
      <h1 className="text-headline">Fresh on campus</h1>
      <p className="mb-6 mt-2 text-ink-muted">
        Reserve from students and societies around you.
      </p>

      <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-3">
        {topCategories.map((category) => (
          <Link
            key={category.id}
            href={"/categories/" + category.path}
            className="rounded-pill bg-canvas-alt px-5 py-2"
          >
            {category.name}
          </Link>
        ))}
        <Link href="/vendors" className="rounded-pill bg-canvas-alt px-5 py-2">
          All vendors
        </Link>
      </nav>

      <h2 className="mb-5 text-title">Featured listings</h2>
      <ProductGrid items={products} />
    </main>
  );
}
