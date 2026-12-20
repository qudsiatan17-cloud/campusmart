import Image from "next/image";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { productImages, products } from "@/db/schema";
import { requireVendor } from "@/lib/vendor";
import { removeProductImageAction, updateProductAction } from "../../../actions";
import { ProductForm } from "../../../_components/product-form";

export const metadata = { title: "Edit product" };
export const dynamic = "force-dynamic";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { vendor } = await requireVendor();
  const { id } = await params;
  const { error, saved } = await searchParams;
  if (!vendor) notFound();

  // Ownership in the WHERE clause: another vendor's product is a 404.
  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
      categoryId: products.categoryId,
      priceCents: products.priceCents,
      stock: products.stock,
      status: products.status,
    })
    .from(products)
    .where(and(eq(products.id, id), eq(products.vendorId, vendor.id)))
    .limit(1);
  const product = rows[0];
  if (!product) notFound();

  const images = await db
    .select({ id: productImages.id, url: productImages.url })
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(asc(productImages.position));

  return (
    <>
      <h1 className="text-headline">Edit product</h1>
      {error && (
        <p role="alert" className="mt-3 rounded-tile bg-canvas-alt px-4 py-3">
          Please check the form values and try again.
        </p>
      )}
      {saved && (
        <p role="status" className="mt-3 rounded-tile bg-canvas-alt px-4 py-3">
          Saved.
        </p>
      )}

      {images.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-3">
          {images.map((img) => (
            <li key={img.id} className="text-center">
              <div className="relative h-24 w-24 overflow-hidden rounded-tile bg-canvas-alt">
                <Image
                  src={img.url}
                  alt={product.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <form action={removeProductImageAction} className="mt-1">
                <input type="hidden" name="imageId" value={img.id} />
                <input type="hidden" name="productId" value={product.id} />
                <button className="text-caption text-link underline">
                  Remove image
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <ProductForm
        action={updateProductAction}
        product={product}
        submitLabel="Save changes"
      />
      <p className="mt-3 max-w-2xl text-caption text-ink-muted">
        Saving revalidates the catalogue and this product page immediately
        (on-demand ISR), so the new price is visible without waiting for the
        60-second window.
      </p>
    </>
  );
}
