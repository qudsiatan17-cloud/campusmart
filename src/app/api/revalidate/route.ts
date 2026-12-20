import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import { logEvent } from "@/lib/logger";

/**
 * POST /api/revalidate (section 6): on-demand cache invalidation for an
 * admin tool or webhook. Secured by the x-revalidate-secret header compared
 * in constant time. Body: { "tag": "products" } or { "path": "/products" }.
 */
const bodySchema = z
  .object({
    tag: z.string().min(1).max(128).optional(),
    path: z.string().min(1).max(256).optional(),
  })
  .refine((b) => Boolean(b.tag) !== Boolean(b.path), {
    message: "Provide exactly one of tag or path.",
  });

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json(
    { error: { code, message } },
    { status, headers: { "Cache-Control": "no-store" } }
  );
}

function secretMatches(provided: string | null): boolean {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected || !provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get("x-revalidate-secret"))) {
    return errorResponse(401, "unauthorized", "Missing or invalid revalidation secret.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "Request body must be JSON.");
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(400, "invalid_body", "Provide exactly one of tag or path.");
  }

  const { tag, path } = parsed.data;
  if (path && (!path.startsWith("/") || path.startsWith("//"))) {
    return errorResponse(400, "invalid_path", "Path must be an internal absolute path.");
  }

  if (tag) revalidateTag(tag, "max");
  if (path) revalidatePath(path);
  logEvent("api.revalidate", { tag: tag ?? null, path: path ?? null });

  return NextResponse.json(
    { revalidated: true, tag: tag ?? null, path: path ?? null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
