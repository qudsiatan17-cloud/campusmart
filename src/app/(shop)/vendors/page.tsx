import type { Metadata } from "next";
import Link from "next/link";
import { getVendors } from "@/db/queries";

export const metadata: Metadata = { title: "Vendors" };
export const revalidate = 60;

export default async function VendorsPage() {
  const vendors = await getVendors();

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
      <h1 className="mb-5 text-headline">Vendors</h1>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {vendors.map((vendor) => (
          <li key={vendor.id}>
            <Link
              href={"/vendors/" + vendor.slug}
              className="block rounded-tile bg-canvas-alt p-5"
            >
              <h2 className="font-semibold">{vendor.name}</h2>
              {vendor.description && (
                <p className="mt-2 text-caption text-ink-muted">
                  {vendor.description}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

