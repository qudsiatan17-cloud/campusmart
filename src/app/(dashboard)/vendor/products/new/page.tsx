import Link from "next/link";

import { requireVendor } from "@/lib/vendor";
import { createProductAction } from "../../actions";
import { ProductForm } from "../../_components/product-form";

export const metadata = { title: "New product" };
export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { vendor } = await requireVendor();
  const { error } = await searchParams;

  if (!vendor) {
    return (
      <>
        <h1 className="text-headline">New product</h1>
        <p className="mt-3 text-ink-muted">
          Create your vendor profile first.{" "}
          <Link href="/vendor/profile" className="text-link underline">
            Vendor profile
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-headline">New product</h1>
      {vendor.status !== "approved" && (
        <p role="alert" className="mt-3 rounded-tile bg-canvas-alt px-4 py-3">
          Your store is {vendor.status}; an admin must approve it before you
          can add products.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-tile bg-canvas-alt px-4 py-3">
          Please check the form: title, description, category, price and stock
          are required.
        </p>
      )}
      <ProductForm action={createProductAction} submitLabel="Create product" />
    </>
  );
}
