import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const user = await requireRole("buyer");
  const { orderId } = await params;

  // Ownership is part of the database WHERE clause.
  // Other users' orders and nonexistent orders are indistinguishable.
  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
      itemId: orderItems.id,
      quantity: orderItems.quantity,
      unitPriceCents: orderItems.unitPriceCents,
      productId: products.id,
      productTitle: products.title,
    })
    .from(orders)
    .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(
      and(
        eq(orders.id, orderId),
        eq(orders.buyerId, user.id)
      )
    );

  if (!rows.length) {
    notFound();
  }

  const first = rows[0];

  if (!first) {
    notFound();
  }

  return (
    <>
      <h1 className="text-headline">
        Order #{first.id.slice(0, 8)}
      </h1>

      <div className="mt-5 rounded-tile bg-canvas-alt p-5">
        <p>
          Status: <strong>{first.status}</strong>
        </p>

        <p className="mt-2 text-caption text-ink-muted">
          Placed on {first.createdAt.toLocaleDateString("en-PK")}
        </p>

        <h2 className="mb-3 mt-6 text-title">Items</h2>

        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.itemId ?? row.id} className="flex justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {row.productTitle ?? "Unavailable product"}
                </p>
                <p className="text-caption text-ink-muted">
                  Quantity: {row.quantity ?? 0}
                </p>
              </div>

              <p className="font-semibold">
                Rs {(
                  ((row.unitPriceCents ?? 0) *
                    (row.quantity ?? 0)) /
                  100
                ).toLocaleString("en-PK")}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-hairline-soft pt-4">
          <p className="flex justify-between font-semibold">
            Total
            <span>
              Rs {(first.totalCents / 100).toLocaleString("en-PK")}
            </span>
          </p>
        </div>
      </div>
    </>
  );
}

