"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { orderItems, orders, products, wishlistItems } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { logEvent } from "@/lib/logger";

const idSchema = z.string().min(1).max(128);

export async function removeWishlistAction(formData: FormData): Promise<void> {
  const user = await requireRole("buyer");
  const parsedId = idSchema.safeParse(formData.get("productId"));
  if (!parsedId.success) redirect("/account/wishlist");
  await db
    .delete(wishlistItems)
    .where(
      and(
        eq(wishlistItems.userId, user.id),
        eq(wishlistItems.productId, parsedId.data)
      )
    );
  redirect("/account/wishlist?saved=removed");
}

/** Buyer cancels their own reserved order; stock is restored atomically. */
export async function cancelOrderAction(formData: FormData): Promise<void> {
  const user = await requireRole("buyer");
  const parsedId = idSchema.safeParse(formData.get("orderId"));
  if (!parsedId.success) redirect("/account/orders");
  const orderId = parsedId.data;

  const rows = await db
    .select({ status: orders.status })
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.buyerId, user.id)))
    .limit(1);
  if (!rows.length) redirect("/account/orders?error=not-yours");
  if (rows[0].status !== "reserved") {
    redirect("/account/orders/" + orderId + "?error=cannot-cancel");
  }

  const items = await db
    .select({ productId: orderItems.productId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));

  await db.transaction(async (tx) => {
    await tx
      .update(orders)
      .set({ status: "cancelled" })
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.buyerId, user.id),
          eq(orders.status, "reserved")
        )
      );
    for (const item of items) {
      await tx
        .update(products)
        .set({
          stock: sql.raw('"stock" + ' + item.quantity),
          updatedAt: new Date(),
        })
        .where(eq(products.id, item.productId));
    }
  });

  logEvent("order.cancelled.by-buyer", { orderId });
  updateTag("products");
  redirect("/account/orders?saved=cancelled");
}
