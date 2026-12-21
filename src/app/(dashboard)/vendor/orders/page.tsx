import Link from "next/link";
import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { orderItems, orders, products, users } from "@/db/schema";
import { formatRupees } from "@/lib/validation";
import { requireVendor } from "@/lib/vendor";
import { updateOrderStatusAction } from "../actions";

export const metadata = { title: "Incoming orders" };
export const dynamic = "force-dynamic";

const NEXT: Record<string, Array<[string, string]>> = {
  reserved: [
    ["confirmed", "Confirm"],
    ["cancelled", "Cancel"],
  ],
  confirmed: [
    ["completed", "Mark completed"],
    ["cancelled", "Cancel"],
  ],
  completed: [],
  cancelled: [],
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { vendor } = await requireVendor();
  const { saved, error } = await searchParams;

  if (!vendor) {
    return (
      <>
        <h1 className="text-headline">Incoming orders</h1>
        <p className="mt-3 text-ink-muted">
          Create your vendor profile first.{" "}
          <Link href="/vendor/profile" className="text-link underline">
            Vendor profile
          </Link>
        </p>
      </>
    );
  }

  const rows = await db
    .select({
      orderId: orders.id,
      status: orders.status,
      createdAt: orders.createdAt,
      buyer: users.name,
      title: products.title,
      quantity: orderItems.quantity,
      unitPriceCents: orderItems.unitPriceCents,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .innerJoin(users, eq(users.id, orders.buyerId))
    .where(eq(products.vendorId, vendor.id))
    .orderBy(desc(orders.createdAt))
    .limit(200);

  type Group = {
    id: string;
    status: string;
    createdAt: Date;
    buyer: string;
    lines: string[];
    totalCents: number;
  };
  const grouped = new Map<string, Group>();
  for (const row of rows) {
    const g = grouped.get(row.orderId) ?? {
      id: row.orderId,
      status: row.status,
      createdAt: row.createdAt,
      buyer: row.buyer,
      lines: [],
      totalCents: 0,
    };
    g.lines.push(row.title + " × " + row.quantity);
    g.totalCents += row.quantity * row.unitPriceCents;
    grouped.set(row.orderId, g);
  }
  const list = Array.from(grouped.values()).slice(0, 50);

  return (
    <>
      <h1 className="text-headline">Incoming orders</h1>
      {saved && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          Order updated.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          That order update is not allowed from its current status.
        </p>
      )}

      {!list.length ? (
        <p className="mt-6 text-ink-muted">No orders yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((order) => (
            <li key={order.id} className="rounded-tile bg-canvas-alt p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold">
                  Order #{order.id.slice(0, 8)} · {order.buyer}
                </p>
                <span className="rounded-pill bg-white px-3 py-1 text-caption">
                  {order.status}
                </span>
              </div>
              <p className="mt-2 text-callout">{order.lines.join(", ")}</p>
              <p className="mt-1 text-caption text-ink-muted">
                {order.createdAt.toLocaleDateString("en-PK")} · your items:{" "}
                {formatRupees(order.totalCents)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(NEXT[order.status] ?? []).map(([status, label]) => (
                  <form key={status} action={updateOrderStatusAction}>
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="status" value={status} />
                    <button className="inline-flex h-11 items-center rounded-pill bg-accent px-5 text-callout font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
                      {label}
                    </button>
                  </form>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
