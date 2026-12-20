import "server-only";

import { randomUUID } from "node:crypto";
import { and, eq, gte, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { products, vendors, orders, orderItems } from "@/db/schema";
import { logEvent } from "@/lib/logger";

export type ReservationResult =
  | { success: true; orderId: string }
  | { success: false; reason: "out_of_stock" | "unavailable" };

/**
 * Reserve `quantity` units atomically (M3.4). The conditional UPDATE is the
 * lock: PostgreSQL rechecks `stock >= quantity` after waiting for competing
 * updates, so two buyers racing for the last unit cannot both succeed.
 * The order rows are written in the same transaction.
 */
export async function reserveProductForBuyer(
  buyerId: string,
  productId: string,
  quantity = 1
): Promise<ReservationResult> {
  const qty = Math.min(Math.max(Math.trunc(quantity) || 1, 1), 10);

  return db.transaction(async (tx) => {
    const updated = await tx
      .update(products)
      .set({
        stock: sql.raw('"stock" - ' + qty),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(products.id, productId),
          eq(products.status, "published"),
          gte(products.stock, qty),
          // Checked inside the UPDATE so a blocked vendor never loses stock.
          inArray(
            products.vendorId,
            tx
              .select({ id: vendors.id })
              .from(vendors)
              .where(eq(vendors.status, "approved"))
          )
        )
      )
      .returning({
        id: products.id,
        priceCents: products.priceCents,
        vendorId: products.vendorId,
      });

    const product = updated[0];

    if (!product) {
      logEvent("reservation.rejected", { productId, quantity: qty });
      return { success: false, reason: "out_of_stock" };
    }

    const orderId = randomUUID();

    await tx.insert(orders).values({
      id: orderId,
      buyerId,
      status: "reserved",
      totalCents: product.priceCents * qty,
    });

    await tx.insert(orderItems).values({
      id: randomUUID(),
      orderId,
      productId: product.id,
      quantity: qty,
      unitPriceCents: product.priceCents,
    });

    logEvent("reservation.created", { productId, quantity: qty });
    return { success: true, orderId };
  });
}
