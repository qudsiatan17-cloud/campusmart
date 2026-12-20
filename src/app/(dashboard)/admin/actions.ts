"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { products, reviews, vendors } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { logEvent } from "@/lib/logger";

const idSchema = z.string().min(1).max(128);

/** Approve or suspend a vendor (admin only, re-checked server-side). */
export async function setVendorStatusAction(formData: FormData): Promise<void> {
  await requireRole("admin");
  const parsedId = idSchema.safeParse(formData.get("vendorId"));
  const status = formData.get("status");
  if (!parsedId.success || (status !== "approved" && status !== "suspended")) {
    redirect("/admin/vendors?error=invalid");
  }

  const updated = await db
    .update(vendors)
    .set({ status })
    .where(eq(vendors.id, parsedId.data))
    .returning({ slug: vendors.slug });

  if (updated[0]) {
    updateTag("products");
    updateTag("vendor:" + updated[0].slug);
    revalidatePath("/vendors");
    revalidatePath("/vendors/" + updated[0].slug);
    logEvent("admin.vendor.status", { vendorId: parsedId.data, status });
  }
  redirect("/admin/vendors?saved=1");
}

/**
 * Remove a listing: unpublish it. Hard-deleting would destroy order history
 * (order_items restricts product deletion), so moderation hides the listing
 * and keeps the audit trail.
 */
export async function removeListingAction(formData: FormData): Promise<void> {
  await requireRole("admin");
  const parsedId = idSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/admin/reports?error=invalid");

  await db
    .update(products)
    .set({ status: "draft", updatedAt: new Date() })
    .where(eq(products.id, parsedId.data));
  updateTag("products");
  updateTag("product:" + parsedId.data);
  revalidatePath("/products");
  revalidatePath("/products/" + parsedId.data);
  logEvent("admin.listing.removed", { productId: parsedId.data });
  redirect("/admin/reports?saved=listing");
}

/** Remove a review (admin moderation). */
export async function removeReviewAction(formData: FormData): Promise<void> {
  await requireRole("admin");
  const parsedId = idSchema.safeParse(formData.get("reviewId"));
  if (!parsedId.success) redirect("/admin/reports?error=invalid");

  const removed = await db
    .delete(reviews)
    .where(eq(reviews.id, parsedId.data))
    .returning({ productId: reviews.productId });
  if (removed[0]) updateTag("product:" + removed[0].productId);
  logEvent("admin.review.removed", { reviewId: parsedId.data });
  redirect("/admin/reports?saved=review");
}
