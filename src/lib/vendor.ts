import "server-only";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { vendors } from "@/db/schema";
import { requireRole, type AuthUser } from "@/lib/auth";

export type VendorProfile = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  status: "pending" | "approved" | "suspended";
};

/** The vendor profile owned by a user, or null if they have not created one. */
export async function getVendorForUser(
  userId: string
): Promise<VendorProfile | null> {
  const rows = await db
    .select({
      id: vendors.id,
      slug: vendors.slug,
      name: vendors.name,
      description: vendors.description,
      status: vendors.status,
    })
    .from(vendors)
    .where(eq(vendors.ownerId, userId))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Two-level protection (M3.2): the proxy checks the cookie, and every vendor
 * page/action re-checks the role here and scopes queries to this vendor id.
 */
export async function requireVendor(): Promise<{
  user: AuthUser;
  vendor: VendorProfile | null;
}> {
  const user = await requireRole("vendor");
  const vendor = await getVendorForUser(user.id);
  return { user, vendor };
}
