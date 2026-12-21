import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/shop/catalog";
import { getProducts, getVendorBySlug, getVendors } from "@/db/queries";

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const vendors = await getVendors();

  return vendors.map((vendor) => ({
    slug: vendor.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);

  if (!vendor) return { title: "Vendor not found" };

  return {
    title: vendor.name,
    description:
      vendor.description ?? "Browse products from " + vendor.name,
  };
}

export default async function VendorPage({ params }: Props) {
  const { slug } = await params;
  const vendor = await getVendorBySlug(slug);

  if (!vendor) notFound();

  const result = await getProducts({
    vendorSlug: slug,
    limit: 50,
  });

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:px-8">
      <h1 className="mb-3 text-headline">{vendor.name}</h1>

      {vendor.description && (
        <p className="mb-5 text-ink-muted">{vendor.description}</p>
      )}

      <ProductGrid items={result.items} />
    </main>
  );
}

