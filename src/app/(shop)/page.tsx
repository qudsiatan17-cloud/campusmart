import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/shop/catalog";
import { getCategories, getHomeProducts, getVendors } from "@/db/queries";
export const revalidate = 60;
const categoryArt: Record<string, string> = {
  books: "/products/books-textbooks.jpg",
  merch: "/products/backpack.jpg",
  services: "/products/design-studio.jpg",
};
export default async function Home() {
  const [products, categories, vendors] = await Promise.all([getHomeProducts(), getCategories(), getVendors()]);
  const topCategories = categories.filter((c) => c.parentId === null);
  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:px-8 md:px-6 lg:px-8">
      <section className="rounded-card bg-canvas-alt px-6 py-10 md:px-10 md:py-14">
        <p className="text-callout font-semibold uppercase tracking-wide text-accent">CampusMart</p>
        <h1 className="mt-2 max-w-2xl text-hero">Everything campus life needs, from people on campus.</h1>
        <p className="mt-4 max-w-xl text-lead text-ink-muted">Textbooks, merch, gadgets and student services — reserve online, pick up on campus, pay the vendor directly.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/products" className="inline-flex h-12 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Browse listings</Link>
          <Link href="/register" className="inline-flex h-12 items-center rounded-pill border border-accent px-6 font-medium text-link transition-colors hover:bg-accent hover:text-white">Start selling</Link>
        </div>
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-3">
          <div><dt className="text-caption text-ink-muted">Live listings</dt><dd className="text-title tabular-nums">2,500</dd></div>
          <div><dt className="text-caption text-ink-muted">Campus vendors</dt><dd className="text-title tabular-nums">{vendors.length}</dd></div>
          <div><dt className="text-caption text-ink-muted">Reservation hold</dt><dd className="text-title tabular-nums">24 hrs</dd></div>
        </dl>
      </section>

      <section aria-label="Categories" className="mt-10 grid gap-4 sm:grid-cols-3">
        {topCategories.map((category) => (
          <Link key={category.id} href={"/categories/" + category.path} className="group relative overflow-hidden rounded-card">
            <div className="relative aspect-[16/10]">
              <Image src={categoryArt[category.slug] ?? "/products/books-library.jpg"} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
              <span className="absolute bottom-4 left-5 text-title text-white">{category.name}</span>
            </div>
          </Link>))}
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-title">Featured listings</h2>
          <Link href="/products" className="text-link underline">See all</Link>
        </div>
        <ProductGrid items={products} />
      </section>

      <section className="mt-14 rounded-card bg-canvas-alt px-6 py-8 md:px-10">
        <h2 className="text-title">How reserving works</h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">
          <li><p className="font-semibold">1. Find it</p><p className="mt-1 text-ink-muted">Search books, merch and services from students and societies around you.</p></li>
          <li><p className="font-semibold">2. Reserve it</p><p className="mt-1 text-ink-muted">One tap holds the item for you — stock updates live, so the last unit is never sold twice.</p></li>
          <li><p className="font-semibold">3. Pick it up</p><p className="mt-1 text-ink-muted">Meet the vendor on campus, check the item, and pay them directly.</p></li>
        </ol>
      </section>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-title">Popular vendors</h2>
          <Link href="/vendors" className="text-link underline">All vendors</Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.slice(0, 6).map((vendor) => (
            <li key={vendor.id}><Link href={"/vendors/" + vendor.slug} className="block h-full rounded-tile bg-canvas-alt p-5 transition-colors hover:bg-hairline-soft">
              <h3 className="font-semibold">{vendor.name}</h3>
              {vendor.description && <p className="mt-2 text-callout text-ink-muted">{vendor.description}</p>}
            </Link></li>))}
        </ul>
      </section>
    </main>
  );
}
