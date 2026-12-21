import Link from "next/link";

import { requireVendor } from "@/lib/vendor";
import { saveVendorProfileAction } from "../actions";

export const metadata = { title: "Vendor profile" };
export const dynamic = "force-dynamic";

const field = "mt-1 h-11 w-full rounded-field border border-edge px-3";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { vendor } = await requireVendor();
  const { saved, error } = await searchParams;

  return (
    <>
      <h1 className="text-headline">Vendor profile</h1>
      {vendor ? (
        <p className="mt-2 text-ink-muted">
          Status: <strong>{vendor.status}</strong> · Storefront:{" "}
          <Link href={"/vendors/" + vendor.slug} className="text-link underline">
            /vendors/{vendor.slug}
          </Link>{" "}
          (short link /s/{vendor.slug})
        </p>
      ) : (
        <p className="mt-2 text-ink-muted">
          Create your store profile. It starts as pending; an admin approves
          it before listings appear publicly.
        </p>
      )}
      {saved && (
        <p role="status" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          {saved === "pending-approval"
            ? "Profile created and waiting for admin approval."
            : "Profile saved."}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-tile bg-canvas-alt px-4 py-3">
          Please enter a store name (2-120 characters).
        </p>
      )}

      <form action={saveVendorProfileAction} className="mt-6 max-w-2xl space-y-4">
        <label className="block text-callout">
          Store name
          <input
            name="name"
            required
            minLength={2}
            maxLength={120}
            defaultValue={vendor?.name ?? ""}
            className={field}
          />
        </label>
        <label className="block text-callout">
          Description
          <textarea
            name="description"
            maxLength={1000}
            rows={4}
            defaultValue={vendor?.description ?? ""}
            className="mt-1 w-full rounded-field border border-edge px-3 py-2"
          />
        </label>
        <button className="inline-flex h-12 items-center rounded-pill bg-accent px-7 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">
          {vendor ? "Save profile" : "Create profile"}
        </button>
      </form>
    </>
  );
}
