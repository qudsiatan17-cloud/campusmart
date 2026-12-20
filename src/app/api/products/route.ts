import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getProducts } from "@/db/queries";
import { decodeCursor } from "@/lib/catalog";
import { timed } from "@/lib/logger";

/**
 * GET /api/products?q=&category=&cursor= (section 6)
 * Cursor-paginated JSON search used by the CSR search suggestions.
 * Input is validated; errors use one consistent shape:
 * { error: { code, message } }.
 */
const querySchema = z.object({
  q: z.string().max(120).optional(),
  category: z.string().max(80).optional(),
  min: z.string().max(20).optional(),
  max: z.string().max(20).optional(),
  sort: z.enum(["newest", "low", "high"]).optional(),
  cursor: z.string().max(512).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = querySchema.safeParse(params);
  if (!parsed.success) {
    return errorResponse(400, "invalid_query", "Invalid search parameters.");
  }
  const { q, category, min, max, sort, cursor, limit } = parsed.data;

  if (cursor && !decodeCursor(cursor)) {
    return errorResponse(400, "invalid_cursor", "The pagination cursor is not valid.");
  }
  if ((min && Number.isNaN(Number(min))) || (max && Number.isNaN(Number(max)))) {
    return errorResponse(400, "invalid_price", "Price filters must be numbers.");
  }

  const result = await timed("api.products", () =>
    getProducts({ q, category, min, max, sort, cursor, limit: limit ?? 20 })
  );

  return NextResponse.json(
    {
      items: result.items.map((item) => ({
        id: item.id,
        title: item.title,
        priceCents: item.price,
        vendor: item.vendor,
        vendorSlug: item.vendorSlug,
        category: item.category,
        stock: item.stock,
        image: item.image,
      })),
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
    },
    {
      headers: {
        // Short shared cache: suggestions stay fresh, origin is protected.
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    }
  );
}
