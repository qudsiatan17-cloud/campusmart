import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { products, vendors } from "@/db/schema";

export const dynamic = "force-dynamic";

/**
 * GET /api/products/[id]/stock: live stock for the CSR badge.
 * Never cached; unknown or unpublished products are a JSON 404.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!z.string().min(1).max(128).safeParse(id).success) {
    return NextResponse.json(
      { error: { code: "invalid_id", message: "Invalid product id." } },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rows = await db
    .select({ stock: products.stock })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .where(
      and(
        eq(products.id, id),
        eq(products.status, "published"),
        eq(vendors.status, "approved")
      )
    )
    .limit(1);

  if (!rows[0]) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Product not found." } },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { id, stock: rows[0].stock },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
