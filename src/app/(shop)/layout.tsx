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
      <header className="sticky top-0 z-10 border-b border-hairline-soft bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="text-subtitle">
            CampusMart
          </Link>

          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            <Suspense fallback={<div className="h-11 rounded-pill bg-canvas-alt" />}>
              <SearchBox />
            </Suspense>
          </div>

          <Link
            href="/login"
            className="ml-auto rounded-pill bg-accent px-4 py-2 text-callout text-white"
          >
            Log in
          </Link>
        </div>

        <nav
          aria-label="Main"
          className="mx-auto flex max-w-7xl gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 pb-3"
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

      <footer className="border-t border-hairline-soft px-4 py-8 text-center text-caption text-ink-muted">
        CampusMart, a CSC337 project
      </footer>
    </>
  );
}

