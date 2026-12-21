import Link from "next/link";
import { and, count, eq, sql, sum } from "drizzle-orm";

import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { formatRupees } from "@/lib/validation";
import { requireVendor } from "@/lib/vendor";

export const metadata = { title: "Sales dashboard" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const { vendor } = await requireVendor();

  if (!vendor) {
    return (
      <>
        <h1 className="text-headline">Sales dashboard</h1>
        <p className="mt-3 text-ink-muted">
          Create your vendor profile first. An admin approves it before your
          listings appear in the catalogue.
        </p>
        <Link
          href="/vendor/profile"
          className="mt-4 inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
        >
          Create vendor profile
        </Link>
      </>
    );
  }

  const [productCounts, sales, incoming] = await Promise.all([
    db
      .select({ status: products.status, value: count() })
      .from(products)
      .where(eq(products.vendorId, vendor.id))
      .groupBy(products.status),
    db
      .select({
        revenue: sum(
          sql`${orderItems.quantity} * ${orderItems.unitPriceCents}`
        ),
        units: sum(orderItems.quantity),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .innerJoin(products, eq(products.id, orderItems.productId))
      .where(
        and(
          eq(products.vendorId, vendor.id),
          eq(orders.status, "completed")
        )
      ),
    db
      .select({ value: count() })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .innerJoin(products, eq(products.id, orderItems.productId))
      .where(
        and(
          eq(products.vendorId, vendor.id),
          eq(orders.status, "reserved")
        )
      ),
  ]);

  const published =
    productCounts.find((r) => r.status === "published")?.value ?? 0;
  const drafts = productCounts.find((r) => r.status === "draft")?.value ?? 0;
  const revenueCents = Number(sales[0]?.revenue ?? 0);
  const unitsSold = Number(sales[0]?.units ?? 0);

  const cards: Array<[string, string]> = [
    ["Store", vendor.name + " (" + vendor.status + ")"],
    ["Published listings", String(published)],
    ["Draft listings", String(drafts)],
    ["Reserved orders waiting", String(incoming[0]?.value ?? 0)],
    ["Completed revenue", formatRupees(revenueCents)],
    ["Units sold (completed)", String(unitsSold)],
  ];

  return (
    <>
      <h1 className="text-headline">Sales dashboard</h1>
      {vendor.status !== "approved" && (
        <p role="alert" className="mt-3 rounded-tile bg-canvas-alt px-4 py-3">
          Your store is {vendor.status}. Listings stay hidden until an admin
          approves the store.
        </p>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <li key={label} className="rounded-tile bg-canvas-alt p-5">
            <p className="text-caption text-ink-muted">{label}</p>
            <p className="mt-1 text-title">{value}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex gap-3">
        <Link
          href="/vendor/products/new"
          className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
        >
          New product
        </Link>
        <Link href="/vendor/orders" className="rounded-pill bg-canvas-alt px-5 py-2">
          Incoming orders
        </Link>
      </p>
    </>
  );
}
