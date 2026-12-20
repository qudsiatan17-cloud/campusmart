import { z } from "zod";

/** Shared validation schemas (M3.3). Used by Server Actions and unit tests. */

export const productSchema = z.object({
  title: z.string().trim().min(3, "Title must contain at least 3 characters").max(160),
  description: z.string().trim().min(10, "Description must contain at least 10 characters").max(4000),
  categoryId: z.string().min(1, "Choose a category").max(128),
  priceRupees: z.coerce.number().min(0, "Price cannot be negative").max(10_000_000),
  stock: z.coerce.number().int("Stock must be a whole number").min(0).max(100_000),
  status: z.enum(["draft", "published"]),
});

export type ProductInput = z.infer<typeof productSchema>;

export const reviewSchema = z.object({
  productId: z.string().min(1).max(128),
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5),
  body: z.string().trim().min(3, "Write a few words").max(2000),
});

export const orderStatusSchema = z.object({
  orderId: z.string().min(1).max(128),
  status: z.enum(["reserved", "confirmed", "completed", "cancelled"]),
});

/** Money is stored as integer minor units (paisa/cents), never floats. */
export function rupeesToCents(rupees: number): number {
  return Math.round(rupees * 100);
}

export function formatRupees(cents: number): string {
  return (
    "Rs " +
    (cents / 100).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    })
  );
}

/* Image upload rules (M3.6): at most 5 images, 2 MB each, raster types only. */
export const MAX_PRODUCT_IMAGES = 5;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export function validateImageMeta(meta: {
  type: string;
  size: number;
}): string | null {
  if (!(meta.type in ALLOWED_IMAGE_TYPES)) {
    return "Only JPEG, PNG, WebP or AVIF images are allowed.";
  }
  if (meta.size <= 0) return "The uploaded image is empty.";
  if (meta.size > MAX_IMAGE_BYTES) return "Each image must be 2 MB or smaller.";
  return null;
}

/** Slug for a new vendor storefront, e.g. "Ali Books!" -> "ali-books". */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
