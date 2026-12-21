import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { NavLink } from "@/components/nav-link";
import { SearchBox } from "@/components/search-box";
import { getCategories } from "@/db/queries";

export const revalidate = 60;

export default async function ShopLayout({
  children,
}: {
  children: ReactNode;
}) {
  const categories = await getCategories();
  const topCategories = categories.filter(
    (category) => category.parentId === null
  );

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-hairline-soft bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 md:px-6 lg:px-8">
          <Link href="/" className="text-subtitle">
            CampusMart
          </Link>

          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            <Suspense fallback={<div className="h-11 rounded-pill bg-canvas-alt" />}>
              <SearchBox />
            </Suspense>
          </div>

          <Link href="/register" className="ml-auto hidden h-11 items-center rounded-pill px-4 text-callout font-medium text-link transition-colors hover:bg-canvas-alt sm:inline-flex">Sell on CampusMart</Link>
          <Link href="/login" className="inline-flex h-11 items-center rounded-pill bg-accent px-5 text-callout font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Log in</Link>
        </div>

        <nav
          aria-label="Main"
          className="mx-auto flex max-w-7xl gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 pb-3 md:px-6 lg:px-8"
        >
          <NavLink href="/products">All</NavLink>

          {topCategories.map((category) => (
            <NavLink
              key={category.id}
              href={"/categories/" + category.path}
            >
              {category.name}
            </NavLink>
          ))}

          <NavLink href="/vendors">Vendors</NavLink>
          <NavLink href="/help">Help</NavLink>
        </nav>
      </header>

      {children}

      <footer className="mt-16 border-t border-hairline-soft bg-canvas-alt">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 md:px-6 lg:px-8">
          <div>
            <p className="text-subtitle">CampusMart</p>
            <p className="mt-2 text-callout text-ink-muted">The marketplace for campus life — books, merch, gadgets and student services, reserved online and picked up on campus.</p>
          </div>
          <nav aria-label="Shop">
            <h2 className="font-semibold">Shop</h2>
            <ul className="mt-3 space-y-2 text-callout text-ink-muted">
              <li><Link href="/products" className="hover:text-ink hover:underline">All listings</Link></li>
              {topCategories.map((c) => <li key={c.id}><Link href={"/categories/" + c.path} className="hover:text-ink hover:underline">{c.name}</Link></li>)}
              <li><Link href="/vendors" className="hover:text-ink hover:underline">Vendors</Link></li>
            </ul>
          </nav>
          <nav aria-label="Help">
            <h2 className="font-semibold">Help</h2>
            <ul className="mt-3 space-y-2 text-callout text-ink-muted">
              <li><Link href="/help/orders/reserving" className="hover:text-ink hover:underline">Reserving an item</Link></li>
              <li><Link href="/help/orders/refunds" className="hover:text-ink hover:underline">Refunds and disputes</Link></li>
              <li><Link href="/help/selling/getting-started" className="hover:text-ink hover:underline">Start selling</Link></li>
              <li><Link href="/help" className="hover:text-ink hover:underline">Help centre</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="font-semibold">Sell with us</h2>
            <p className="mt-3 text-callout text-ink-muted">Student societies and small shops reach the whole campus with live stock and instant reservations.</p>
            <Link href="/register" className="mt-3 inline-block text-callout font-medium text-link underline">Open your shop</Link>
          </div>
        </div>
        <p className="border-t border-hairline-soft px-4 py-4 text-center text-caption text-ink-muted">CampusMart — CSC337 Advance Web Technologies, COMSATS University Islamabad</p>
      </footer>
    </>
  );
}

