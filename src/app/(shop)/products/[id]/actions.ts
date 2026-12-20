"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orderItems, orders, reviews, wishlistItems } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { logEvent } from "@/lib/logger";
import { reserveProductForBuyer } from "@/lib/reservations";
import { reviewSchema } from "@/lib/validation";

const productIdSchema = z.string().min(1).max(128);

function productPath(productId: string, error?: string): string {
  const base = "/products/" + encodeURIComponent(productId);
  return error ? base + "?error=" + error : base;
}

/**
 * Reserve (M3.3/M3.4). A visitor is sent to login with `next` pointing back
 * to this product, so after login they return here, not to the home page
 * (brief section 3, first scenario). Role and stock are re-checked on the
 * server; nothing from the client is trusted.
 */
export async function reserveProductAction(formData: FormData): Promise<void> {
  const parsedId = productIdSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/products");
  const productId = parsedId.data;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=" + encodeURIComponent(productPath(productId)));
  }
  if (user.role !== "buyer") redirect(productPath(productId, "buyer-only"));

  const quantity = Number(formData.get("quantity") ?? 1);
  const result = await reserveProductForBuyer(user.id, productId, quantity);

  if (!result.success) {
    redirect(productPath(productId, "out-of-stock"));
  }

  updateTag("products");
  updateTag("product:" + productId);
  redirect("/account/orders/" + result.orderId);
}

/** Toggle a wishlist item (buyer only, ownership is the session user). */
export async function toggleWishlistAction(formData: FormData): Promise<void> {
  const parsedId = productIdSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/products");
  const productId = parsedId.data;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=" + encodeURIComponent(productPath(productId)));
  }
  if (user.role !== "buyer") redirect(productPath(productId, "buyer-only"));

  const existing = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(
      and(
        eq(wishlistItems.userId, user.id),
        eq(wishlistItems.productId, productId)
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, user.id),
          eq(wishlistItems.productId, productId)
        )
      );
    logEvent("wishlist.removed", { productId });
  } else {
    await db
      .insert(wishlistItems)
      .values({ userId: user.id, productId })
      .onConflictDoNothing();
    logEvent("wishlist.added", { productId });
  }

  redirect(productPath(productId));
}

/**
 * Post a review (M3.3): only a buyer with a completed order containing this
 * product may review it, and the unique (product_id, user_id) index stops
 * duplicates even under concurrent submissions.
 */
export async function postReviewAction(formData: FormData): Promise<void> {
  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    const id = String(formData.get("productId") ?? "");
    redirect(id ? productPath(id, "review-invalid") : "/products");
  }
  const { productId, rating, body } = parsed.data;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=" + encodeURIComponent(productPath(productId)));
  }
  if (user.role !== "buyer") redirect(productPath(productId, "buyer-only"));

  const completed = await db
    .select({ id: orders.id })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .where(
      and(
        eq(orders.buyerId, user.id),
        eq(orders.status, "completed"),
        eq(orderItems.productId, productId)
      )
    )
    .limit(1);

  if (completed.length === 0) {
    redirect(productPath(productId, "review-not-eligible"));
  }

  try {
    await db.insert(reviews).values({
      id: randomUUID(),
      productId,
      userId: user.id,
      rating,
      body,
    });
  } catch {
    redirect(productPath(productId, "review-duplicate"));
  }

  logEvent("review.created", { productId, rating });
  updateTag("product:" + productId);
  redirect(productPath(productId));
}
