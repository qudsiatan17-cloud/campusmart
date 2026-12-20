"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
  orderItems,
  orders,
  productImages,
  products,
  vendors,
} from "@/db/schema";
import { logEvent } from "@/lib/logger";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_PRODUCT_IMAGES,
  orderStatusSchema,
  productSchema,
  rupeesToCents,
  slugify,
  validateImageMeta,
} from "@/lib/validation";
import { requireVendor } from "@/lib/vendor";

const idSchema = z.string().min(1).max(128);

function invalidateCatalogue(productId?: string, vendorSlug?: string): void {
  // On-demand revalidation (M2.5): precise tags first, then the paths a
  // visitor would reload. updateTag gives read-your-own-writes in Next 16.
  updateTag("products");
  if (productId) updateTag("product:" + productId);
  if (vendorSlug) updateTag("vendor:" + vendorSlug);
  revalidatePath("/");
  revalidatePath("/products");
  if (productId) revalidatePath("/products/" + productId);
  if (vendorSlug) revalidatePath("/vendors/" + vendorSlug);
}

async function saveImages(
  productId: string,
  files: File[]
): Promise<string | null> {
  const real = files.filter((f) => f.size > 0);
  if (real.length > MAX_PRODUCT_IMAGES) {
    return "Upload at most " + MAX_PRODUCT_IMAGES + " images per product.";
  }
  for (const file of real) {
    const problem = validateImageMeta({ type: file.type, size: file.size });
    if (problem) return problem;
  }
  if (!real.length) return null;

  const uploadRoot = path.join(/*turbopackIgnore: true*/ process.cwd(),
    process.env.UPLOAD_DIR ?? "public/uploads"
  );
  await mkdir(uploadRoot, { recursive: true });

  const existing = await db
    .select({ id: productImages.id })
    .from(productImages)
    .where(eq(productImages.productId, productId));
  if (existing.length + real.length > MAX_PRODUCT_IMAGES) {
    return "A product can have at most " + MAX_PRODUCT_IMAGES + " images.";
  }

  let position = existing.length;
  for (const file of real) {
    const ext = ALLOWED_IMAGE_TYPES[file.type];
    const filename = productId + "-" + randomUUID() + "." + ext;
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadRoot, filename), bytes);
    await db.insert(productImages).values({
      id: randomUUID(),
      productId,
      url: "/uploads/" + filename,
      position: position++,
    });
  }
  return null;
}

function parseProduct(formData: FormData) {
  return productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    priceRupees: formData.get("priceRupees"),
    stock: formData.get("stock"),
    status: formData.get("status"),
  });
}

export async function createProductAction(formData: FormData): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");
  if (vendor.status !== "approved") {
    redirect("/vendor/products?error=vendor-not-approved");
  }

  const parsed = parseProduct(formData);
  if (!parsed.success) redirect("/vendor/products/new?error=invalid");
  const input = parsed.data;

  const productId = randomUUID();
  await db.insert(products).values({
    id: productId,
    vendorId: vendor.id,
    categoryId: input.categoryId,
    title: input.title,
    description: input.description,
    priceCents: rupeesToCents(input.priceRupees),
    stock: input.stock,
    status: input.status,
  });

  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File);
  const imageProblem = await saveImages(productId, files);
  logEvent("product.created", { productId, vendorId: vendor.id });
  invalidateCatalogue(productId, vendor.slug);
  redirect(
    "/vendor/products" + (imageProblem ? "?error=image" : "?saved=1")
  );
}

export async function updateProductAction(formData: FormData): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");

  const parsedId = idSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/vendor/products");
  const productId = parsedId.data;

  const parsed = parseProduct(formData);
  if (!parsed.success) {
    redirect("/vendor/products/" + productId + "/edit?error=invalid");
  }
  const input = parsed.data;

  // Ownership is in the WHERE clause: a vendor can only edit their own rows.
  const updated = await db
    .update(products)
    .set({
      title: input.title,
      description: input.description,
      categoryId: input.categoryId,
      priceCents: rupeesToCents(input.priceRupees),
      stock: input.stock,
      status: input.status,
      updatedAt: new Date(),
    })
    .where(
      and(eq(products.id, productId), eq(products.vendorId, vendor.id))
    )
    .returning({ id: products.id });

  if (!updated.length) redirect("/vendor/products?error=not-yours");

  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File);
  const imageProblem = await saveImages(productId, files);
  logEvent("product.updated", { productId, vendorId: vendor.id });
  invalidateCatalogue(productId, vendor.slug);
  redirect(
    "/vendor/products" + (imageProblem ? "?error=image" : "?saved=1")
  );
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");

  const parsedId = idSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/vendor/products");
  const productId = parsedId.data;

  const owned = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.vendorId, vendor.id)))
    .limit(1);
  if (!owned.length) redirect("/vendor/products?error=not-yours");

  try {
    await db.transaction(async (tx) => {
      await tx
        .delete(productImages)
        .where(eq(productImages.productId, productId));
      await tx.delete(products).where(eq(products.id, productId));
    });
  } catch {
    // order_items references the product (restrict): keep the sales history
    // and unpublish instead of destroying it.
    await db
      .update(products)
      .set({ status: "draft", updatedAt: new Date() })
      .where(eq(products.id, productId));
    invalidateCatalogue(productId, vendor.slug);
    redirect("/vendor/products?error=has-orders-unpublished");
  }

  logEvent("product.deleted", { productId, vendorId: vendor.id });
  invalidateCatalogue(productId, vendor.slug);
  redirect("/vendor/products?saved=1");
}

/** "Publish now": immediate on-demand revalidation (brief scenario 2). */
export async function publishNowAction(formData: FormData): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");
  const parsedId = idSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/vendor/products");
  const productId = parsedId.data;

  const owned = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.vendorId, vendor.id)))
    .limit(1);
  if (!owned.length) redirect("/vendor/products?error=not-yours");

  await db
    .update(products)
    .set({ status: "published", updatedAt: new Date() })
    .where(eq(products.id, productId));
  logEvent("product.published", { productId, vendorId: vendor.id });
  invalidateCatalogue(productId, vendor.slug);
  redirect("/vendor/products?saved=published");
}

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  reserved: ["confirmed", "cancelled"],
  confirmed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

/** Update an incoming order's status; cancelling restores this vendor's stock. */
export async function updateOrderStatusAction(
  formData: FormData
): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");

  const parsed = orderStatusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });
  if (!parsed.success) redirect("/vendor/orders?error=invalid");
  const { orderId, status } = parsed.data;

  const items = await db
    .select({
      productId: orderItems.productId,
      quantity: orderItems.quantity,
      orderStatus: orders.status,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(
      and(eq(orderItems.orderId, orderId), eq(products.vendorId, vendor.id))
    );

  if (!items.length) redirect("/vendor/orders?error=not-yours");
  const current = items[0].orderStatus;
  if (!ALLOWED_TRANSITIONS[current]?.includes(status)) {
    redirect("/vendor/orders?error=bad-transition");
  }

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId));
    if (status === "cancelled") {
      for (const item of items) {
        await tx
          .update(products)
          .set({
            stock: sql.raw('"stock" + ' + item.quantity),
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId));
      }
    }
  });

  logEvent("order.status", { orderId, from: current, to: status });
  updateTag("products");
  redirect("/vendor/orders?saved=1");
}

/** Create (pending) or update the vendor profile. */
export async function saveVendorProfileAction(
  formData: FormData
): Promise<void> {
  const { user, vendor } = await requireVendor();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (name.length < 2 || name.length > 120 || description.length > 1000) {
    redirect("/vendor/profile?error=invalid");
  }

  if (vendor) {
    await db
      .update(vendors)
      .set({ name, description: description || null })
      .where(eq(vendors.id, vendor.id));
    updateTag("vendor:" + vendor.slug);
    updateTag("products");
    redirect("/vendor/profile?saved=1");
  }

  const base = slugify(name) || "vendor";
  let slug = base;
  for (let i = 2; ; i++) {
    const clash = await db
      .select({ id: vendors.id })
      .from(vendors)
      .where(eq(vendors.slug, slug))
      .limit(1);
    if (!clash.length) break;
    slug = base + "-" + i;
  }

  await db.insert(vendors).values({
    id: randomUUID(),
    ownerId: user.id,
    slug,
    name,
    description: description || null,
    status: "pending",
  });
  logEvent("vendor.profile.created", { slug });
  redirect("/vendor/profile?saved=pending-approval");
}

export async function removeProductImageAction(
  formData: FormData
): Promise<void> {
  const { vendor } = await requireVendor();
  if (!vendor) redirect("/vendor/profile?error=create-profile-first");
  const parsedId = idSchema.safeParse(formData.get("imageId"));
  const productId = String(formData.get("productId") ?? "");
  if (!parsedId.success || !productId) redirect("/vendor/products");

  const owned = await db
    .select({ id: productImages.id })
    .from(productImages)
    .innerJoin(products, eq(products.id, productImages.productId))
    .where(
      and(
        eq(productImages.id, parsedId.data),
        eq(products.vendorId, vendor.id)
      )
    )
    .limit(1);
  if (!owned.length) redirect("/vendor/products?error=not-yours");

  await db
    .delete(productImages)
    .where(eq(productImages.id, parsedId.data));
  invalidateCatalogue(productId, vendor.slug);
  redirect("/vendor/products/" + productId + "/edit?saved=1");
}
