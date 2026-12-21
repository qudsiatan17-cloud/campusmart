import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { orders, wishlistItems } from "@/db/schema";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await requireRole("buyer");

  const [orderCounts, wishlistCount, latest] = await Promise.all([
    db
      .select({ status: orders.status, value: count() })
      .from(orders)
      .where(eq(orders.buyerId, user.id))
      .groupBy(orders.status),
    db
      .select({ value: count() })
      .from(wishlistItems)
      .where(eq(wishlistItems.userId, user.id)),
    db
      .select({ id: orders.id, status: orders.status, createdAt: orders.createdAt })
      .from(orders)
      .where(eq(orders.buyerId, user.id))
      .orderBy(desc(orders.createdAt))
      .limit(1),
  ]);

  const byStatus = (status: string) =>
    orderCounts.find((r) => r.status === status)?.value ?? 0;

  const cards: Array<[string, string, string]> = [
    ["Reserved orders", String(byStatus("reserved")), "/account/orders"],
    ["Completed orders", String(byStatus("completed")), "/account/orders"],
    ["Wishlist items", String(wishlistCount[0]?.value ?? 0), "/account/wishlist"],
  ];

  return (
    <>
      <h1 className="text-headline">Your account</h1>
      <p className="mt-2 text-ink-muted">
        {user.name} · {user.email} · {user.role}
      </p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value, href]) => (
          <li key={label}>
            <Link href={href} className="block rounded-tile bg-canvas-alt p-5">
              <span className="text-caption text-ink-muted">{label}</span>
              <span className="mt-1 block text-title">{value}</span>
            </Link>
          </li>
        ))}
      </ul>

      {latest[0] && (
        <p className="mt-6 text-callout">
          Latest order:{" "}
          <Link
            href={"/account/orders/" + latest[0].id}
            className="text-link underline"
          >
            #{latest[0].id.slice(0, 8)} ({latest[0].status})
          </Link>
        </p>
      )}
      <p className="mt-4">
        <Link
          href="/products"
          className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
        >
          Browse listings
        </Link>
      </p>
    </>
  );
}
