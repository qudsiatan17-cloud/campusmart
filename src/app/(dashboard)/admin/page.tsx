import { count, eq, sql, sum } from "drizzle-orm";

import { db } from "@/db";
import { orderItems, orders, products, reviews, users, vendors } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { formatRupees } from "@/lib/validation";

export const metadata = { title: "Platform statistics" };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireRole("admin");

  const [userCounts, vendorCounts, productCounts, orderCounts, revenue, reviewCount] =
    await Promise.all([
      db.select({ role: users.role, value: count() }).from(users).groupBy(users.role),
      db.select({ status: vendors.status, value: count() }).from(vendors).groupBy(vendors.status),
      db.select({ status: products.status, value: count() }).from(products).groupBy(products.status),
      db.select({ status: orders.status, value: count() }).from(orders).groupBy(orders.status),
      db
        .select({
          value: sum(sql`${orderItems.quantity} * ${orderItems.unitPriceCents}`),
        })
        .from(orderItems)
        .innerJoin(orders, eq(orders.id, orderItems.orderId))
        .where(eq(orders.status, "completed")),
      db.select({ value: count() }).from(reviews),
    ]);

  const by = <T extends string>(rows: Array<Record<string, unknown>>, key: string, value: T) =>
    Number(rows.find((r) => r[key] === value)?.value ?? 0);

  const cards: Array<[string, string]> = [
    ["Buyers", String(by(userCounts, "role", "buyer"))],
    ["Vendor accounts", String(by(userCounts, "role", "vendor"))],
    ["Admins", String(by(userCounts, "role", "admin"))],
    ["Approved vendors", String(by(vendorCounts, "status", "approved"))],
    ["Pending vendors", String(by(vendorCounts, "status", "pending"))],
    ["Suspended vendors", String(by(vendorCounts, "status", "suspended"))],
    ["Published listings", String(by(productCounts, "status", "published"))],
    ["Draft listings", String(by(productCounts, "status", "draft"))],
    ["Reserved orders", String(by(orderCounts, "status", "reserved"))],
    ["Completed orders", String(by(orderCounts, "status", "completed"))],
    ["Reviews", String(reviewCount[0]?.value ?? 0)],
    ["Completed revenue (GMV)", formatRupees(Number(revenue[0]?.value ?? 0))],
  ];

  return (
    <>
      <h1 className="text-headline">Platform statistics</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <li key={label} className="rounded-tile bg-canvas-alt p-5">
            <p className="text-caption text-ink-muted">{label}</p>
            <p className="mt-1 text-title">{value}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
