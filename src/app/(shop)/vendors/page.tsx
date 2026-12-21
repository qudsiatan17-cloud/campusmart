import type { Metadata } from "next";
import Link from "next/link";
import { getVendors } from "@/db/queries";
export const metadata: Metadata = { title: "Vendors" };
export const revalidate = 60;
export default async function VendorsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const all = await getVendors();
  const query = q.trim().toLowerCase();
  const vendors = query ? all.filter((v) => (v.name + " " + (v.description ?? "")).toLowerCase().includes(query)) : all;
  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:px-8 md:px-6 lg:px-8">
      <h1 className="text-headline">Campus vendors</h1>
      <p className="mt-2 text-ink-muted">{all.length} student societies, shops and sellers on CampusMart.</p>
      <form role="search" className="mt-6 flex max-w-xl gap-2">
        <label className="sr-only" htmlFor="vendor-search">Search vendors</label>
        <input id="vendor-search" name="q" type="search" defaultValue={q} placeholder="Search vendors by name or specialty" className="h-11 flex-1 rounded-pill bg-canvas-alt px-5" />
        <button className="h-11 rounded-pill bg-accent px-5 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Search</button>
      </form>
      {vendors.length === 0 ? (
        <div className="py-16 text-center"><p className="text-title">No vendors match</p>
        <p className="mt-2 text-ink-muted">Try a shorter search, or browse every shop.</p>
        <Link href="/vendors" className="mt-5 inline-flex h-11 items-center rounded-pill bg-accent px-5 font-medium text-white hover:bg-accent-hover">All vendors</Link></div>
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <li key={vendor.id}><Link href={"/vendors/" + vendor.slug} className="block h-full rounded-tile bg-canvas-alt p-5 transition-colors hover:bg-hairline-soft">
              <h2 className="font-semibold">{vendor.name}</h2>
              {vendor.description && <p className="mt-2 text-callout text-ink-muted">{vendor.description}</p>}
              <p className="mt-3 text-callout font-medium text-link">Visit shop</p>
            </Link></li>))}
        </ul>)}
    </main>
  );
}
