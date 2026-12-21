import { formatRupees } from "@/lib/validation";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export const metadata = {
  title: "Orders",
};

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await requireRole("buyer");

  const rows = await db
    .select({
      id: orders.id,
      status: orders.status,
      totalCents: orders.totalCents,
      createdAt: orders.createdAt,
      itemCount: orderItems.id,
      productTitle: products.title,
    })
    .from(orders)
    .leftJoin(orderItems, eq(orders.id, orderItems.orderId))
    .leftJoin(products, eq(orderItems.productId, products.id))
    .where(eq(orders.buyerId, user.id))
    .orderBy(desc(orders.createdAt));

  const grouped = new Map<
    string,
    {
      id: string;
      status: string;
      totalCents: number;
      createdAt: Date;
      count: number;
      titles: string[];
    }
  >();

  for (const row of rows) {
    const current = grouped.get(row.id);

    if (current) {
      if (row.productTitle) current.titles.push(row.productTitle);
      if (row.itemCount) current.count += 1;
    } else {
      grouped.set(row.id, {
        id: row.id,
        status: row.status,
        totalCents: row.totalCents,
        createdAt: row.createdAt,
        count: row.itemCount ? 1 : 0,
        titles: row.productTitle ? [row.productTitle] : [],
      });
    }
  }

  const ordersList = Array.from(grouped.values());

  return (
    <>
      <h1 className="text-headline">Orders</h1>

      {!ordersList.length ? (
        <p className="mt-6 text-ink-muted">
          You have not placed any orders yet.
          {" "}
          <Link href="/products" className="text-link underline">
            Explore listings
          </Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {ordersList.map((order) => (
            <li
              key={order.id}
              className="rounded-tile bg-canvas-alt p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    Order #{order.id.slice(0, 8)}
                  </p>
                  <p className="mt-1 text-caption text-ink-muted">
                    {order.createdAt.toLocaleDateString("en-PK")}
                  </p>
                </div>

                <span className="rounded-pill bg-white px-3 py-1 text-caption">
                  {order.status}
                </span>
              </div>

              <p className="mt-3 text-callout">
                {order.titles.join(", ")}
              </p>

              <p className="mt-2 text-caption text-ink-muted">
                {order.count} item(s)
              </p>

              <p className="mt-2 font-semibold">
                {formatRupees(order.totalCents)}
              </p>

              <Link
                href={"/account/orders/" + order.id}
                className="mt-3 inline-block text-link underline"
              >
                View order
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

