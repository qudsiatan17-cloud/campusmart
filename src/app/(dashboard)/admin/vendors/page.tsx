import Link from "next/link";
import { asc, count, eq } from "drizzle-orm";

import { db } from "@/db";
import { products, users, vendors } from "@/db/schema";
import { requireRole } from "@/lib/auth";
import { setVendorStatusAction } from "../actions";

export const metadata = { title: "Vendor approvals" };
export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await requireRole("admin");
  const { saved, error } = await searchParams;

  const rows = await db
    .select({
      id: vendors.id,
      slug: vendors.slug,
      name: vendors.name,
      description: vendors.description,
      status: vendors.status,
      owner: users.name,
      ownerEmail: users.email,
      productCount: count(products.id),
    })
    .from(vendors)
    .innerJoin(users, eq(users.id, vendors.ownerId))
    .leftJoin(products, eq(products.vendorId, vendors.id))
    .groupBy(vendors.id, users.name, users.email)
    .orderBy(asc(vendors.status), asc(vendors.name))
    .limit(200);

  const pending = rows.filter((r) => r.status === "pending").length;

  return (
    <>
      <h1 className="text-headline">Vendor approvals</h1>
      <p className="mt-2 text-ink-muted">
        {pending} vendor(s) waiting for approval. Approving or suspending a
        vendor revalidates the public catalogue immediately.
      </p>
      {saved && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          Vendor status updated.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          That update was not valid.
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {rows.map((v) => (
          <li key={v.id} className="rounded-tile bg-canvas-alt p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold">
                {v.name}{" "}
                <span className="text-caption text-ink-muted">
                  /vendors/{v.slug}
                </span>
              </p>
              <span className="rounded-pill bg-white px-3 py-1 text-caption">
                {v.status}
              </span>
            </div>
            <p className="mt-1 text-caption text-ink-muted">
              Owner {v.owner} ({v.ownerEmail}) · {v.productCount} listing(s)
            </p>
            {v.description && <p className="mt-2 text-callout">{v.description}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {v.status !== "approved" && (
                <form action={setVendorStatusAction}>
                  <input type="hidden" name="vendorId" value={v.id} />
                  <input type="hidden" name="status" value="approved" />
                  <button className="inline-flex h-11 items-center rounded-pill bg-accent px-5 text-callout font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
                    Approve
                  </button>
                </form>
              )}
              {v.status !== "suspended" && (
                <form action={setVendorStatusAction}>
                  <input type="hidden" name="vendorId" value={v.id} />
                  <input type="hidden" name="status" value="suspended" />
                  <button className="rounded-pill bg-white px-4 py-2 text-callout">
                    Suspend
                  </button>
                </form>
              )}
              <Link
                href={"/vendors/" + v.slug}
                className="rounded-pill bg-white px-4 py-2 text-callout"
              >
                View storefront
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
