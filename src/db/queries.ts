import { unstable_cache } from "next/cache";
import {
  and,
  or,
  eq,
  gt,
  lt,
  gte,
  lte,
  ilike,
  asc,
  desc,
  inArray,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import { imageForProduct } from "@/lib/product-images";
import {
  products,
  vendors,
  categories,
  productImages,
  reviews,
  users,
} from "@/db/schema";

const CACHE_SECONDS = 60;

export type ProductCard = {
  id: string;
  title: string;
  description: string;
  price: number;
  vendor: string;
  vendorSlug: string;
  category: string;
  categoryPath: string;
  stock: number;
  image: string;
  createdAt: Date;
};

export type ProductFilters = {
  q?: string;
  category?: string;
  vendorSlug?: string;
  min?: string;
  max?: string;
  sort?: string;
  cursor?: string;
  limit?: number;
};

export type ProductPage = {
  items: ProductCard[];
  nextCursor: string | null;
  hasMore: boolean;
};

type CursorData = {
  id: string;
  price?: number;
  createdAt?: string;
};

function encodeCursor(data: CursorData): string {
  return Buffer.from(JSON.stringify(data)).toString("base64url");
}

function decodeCursor(cursor?: string): CursorData | null {
  if (!cursor) return null;

  try {
    const decoded: unknown = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8")
    );

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("id" in decoded) ||
      typeof decoded.id !== "string"
    ) {
      return null;
    }

    return decoded as CursorData;
  } catch {
    return null;
  }
}

function parseRupees(value?: string): number | undefined {
  if (value === undefined || value.trim() === "") return undefined;

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) return undefined;

  return Math.round(amount * 100);
}

function fallbackImage(title: string, category: string, id: string): string {
  return imageForProduct(title, category, id);
}

async function fetchProductPage(filters: ProductFilters): Promise<ProductPage> {
  const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50);
  const cursor = decodeCursor(filters.cursor);

  const conditions = [
    eq(products.status, "published"),
    eq(vendors.status, "approved"),
  ];

  const search = filters.q?.trim();

  if (search) {
    conditions.push(
      or(
        ilike(products.title, "%" + search + "%"),
        ilike(products.description, "%" + search + "%")
      )!
    );
  }

  if (filters.vendorSlug) {
    conditions.push(eq(vendors.slug, filters.vendorSlug));
  }

  const minimum = parseRupees(filters.min);
  const maximum = parseRupees(filters.max);

  if (minimum !== undefined) {
    conditions.push(gte(products.priceCents, minimum));
  }

  if (maximum !== undefined) {
    conditions.push(lte(products.priceCents, maximum));
  }

  if (filters.category) {
    const category = await db.query.categories.findFirst({
      where: eq(categories.slug, filters.category),
    });

    if (!category) {
      return { items: [], nextCursor: null, hasMore: false };
    }

    const matchingCategories = await db
      .select({ id: categories.id })
      .from(categories)
      .where(
        or(
          eq(categories.path, category.path),
          ilike(categories.path, category.path + "/%")
        )
      );

    const categoryIds = matchingCategories.map((item) => item.id);

    if (!categoryIds.length) {
      return { items: [], nextCursor: null, hasMore: false };
    }

    conditions.push(inArray(products.categoryId, categoryIds));
  }

  const sort = filters.sort ?? "newest";

  if (cursor) {
    if (sort === "low" && cursor.price !== undefined) {
      conditions.push(
        or(
          gt(products.priceCents, cursor.price),
          and(
            eq(products.priceCents, cursor.price),
            gt(products.id, cursor.id)
          )
        )!
      );
    } else if (sort === "high" && cursor.price !== undefined) {
      conditions.push(
        or(
          lt(products.priceCents, cursor.price),
          and(
            eq(products.priceCents, cursor.price),
            gt(products.id, cursor.id)
          )
        )!
      );
    } else if (cursor.createdAt) {
      const cursorDate = new Date(cursor.createdAt);

      if (!Number.isNaN(cursorDate.getTime())) {
        conditions.push(
          or(
            lt(products.createdAt, cursorDate),
            and(
              eq(products.createdAt, cursorDate),
              gt(products.id, cursor.id)
            )
          )!
        );
      }
    }
  }

  const ordering =
    sort === "low"
      ? [asc(products.priceCents), asc(products.id)]
      : sort === "high"
        ? [desc(products.priceCents), asc(products.id)]
        : [desc(products.createdAt), asc(products.id)];

  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
      priceCents: products.priceCents,
      stock: products.stock,
      createdAt: products.createdAt,
      vendor: vendors.name,
      vendorSlug: vendors.slug,
      category: categories.slug,
      categoryPath: categories.path,
    })
    .from(products)
    .innerJoin(vendors, eq(products.vendorId, vendors.id))
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(...ordering)
    .limit(limit + 1);

  const hasMore = rows.length > limit;
  const selectedRows = rows.slice(0, limit);

  if (!selectedRows.length) {
    return { items: [], nextCursor: null, hasMore: false };
  }

  // Fetch all images in one additional query rather than N+1 queries.
  const ids = selectedRows.map((item) => item.id);

  const imageRows = await db
    .select({
      productId: productImages.productId,
      url: productImages.url,
    })
    .from(productImages)
    .where(inArray(productImages.productId, ids))
    .orderBy(asc(productImages.position));

  const imageMap = new Map<string, string>();

  for (const image of imageRows) {
    if (!imageMap.has(image.productId)) {
      imageMap.set(image.productId, image.url);
    }
  }

  const items: ProductCard[] = selectedRows.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    price: item.priceCents,
    vendor: item.vendor,
    vendorSlug: item.vendorSlug,
    category: item.category,
    categoryPath: item.categoryPath,
    stock: item.stock,
    image: imageMap.get(item.id) ?? fallbackImage(item.title, item.category, item.id),
    createdAt: item.createdAt,
  }));

  const last = selectedRows[selectedRows.length - 1];

  let nextCursor: string | null = null;

  if (hasMore && last) {
    nextCursor = encodeCursor(
      sort === "low" || sort === "high"
        ? { id: last.id, price: last.priceCents }
        : { id: last.id, createdAt: last.createdAt.toISOString() }
    );
  }

  return { items, nextCursor, hasMore };
}

export async function getProducts(
  filters: ProductFilters = {}
): Promise<ProductPage> {
  const normalized = {
    q: filters.q ?? "",
    category: filters.category ?? "",
    vendorSlug: filters.vendorSlug ?? "",
    min: filters.min ?? "",
    max: filters.max ?? "",
    sort: filters.sort ?? "newest",
    cursor: filters.cursor ?? "",
    limit: filters.limit ?? 20,
  };

  return unstable_cache(
    () => fetchProductPage(normalized),
    ["products", JSON.stringify(normalized)],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getHomeProducts(): Promise<ProductCard[]> {
  return unstable_cache(
    async () => {
      const result = await fetchProductPage({
        sort: "newest",
        limit: 10,
      });

      return result.items;
    },
    ["home-products"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getProductById(id: string) {
  return unstable_cache(
    async () => {
      const rows = await db
        .select({
          id: products.id,
          title: products.title,
          description: products.description,
          priceCents: products.priceCents,
          stock: products.stock,
          createdAt: products.createdAt,
          updatedAt: products.updatedAt,
          vendor: vendors.name,
          vendorSlug: vendors.slug,
          vendorId: vendors.id,
          category: categories.slug,
          categoryName: categories.name,
          categoryPath: categories.path,
          categoryId: categories.id,
        })
        .from(products)
        .innerJoin(vendors, eq(products.vendorId, vendors.id))
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .where(
          and(
            eq(products.id, id),
            eq(products.status, "published"),
            eq(vendors.status, "approved")
          )
        )
        .limit(1);

      const product = rows[0];

      if (!product) return null;

      const images = await db
        .select({ url: productImages.url })
        .from(productImages)
        .where(eq(productImages.productId, id))
        .orderBy(asc(productImages.position));

      return {
        ...product,
        price: product.priceCents,
        image: images[0]?.url ?? fallbackImage(product.title, product.category, product.id),
      };
    },
    ["product", id],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products", "product:" + id],
    }
  )();
}

export async function getProductReviews(id: string) {
  return unstable_cache(
    async () => {
      return db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          body: reviews.body,
          createdAt: reviews.createdAt,
          reviewer: users.name,
        })
        .from(reviews)
        .innerJoin(users, eq(reviews.userId, users.id))
        .where(eq(reviews.productId, id))
        .orderBy(desc(reviews.createdAt))
        .limit(30);
    },
    ["product-reviews", id],
    {
      revalidate: CACHE_SECONDS,
      tags: ["product:" + id],
    }
  )();
}

export async function getVendorBySlug(slug: string) {
  return unstable_cache(
    async () => {
      const rows = await db
        .select({
          id: vendors.id,
          name: vendors.name,
          slug: vendors.slug,
          description: vendors.description,
          status: vendors.status,
        })
        .from(vendors)
        .where(
          and(
            eq(vendors.slug, slug),
            eq(vendors.status, "approved")
          )
        )
        .limit(1);

      return rows[0] ?? null;
    },
    ["vendor", slug],
    {
      revalidate: CACHE_SECONDS,
      tags: ["vendor:" + slug],
    }
  )();
}

export async function getVendors() {
  return unstable_cache(
    async () => {
      return db
        .select({
          id: vendors.id,
          name: vendors.name,
          slug: vendors.slug,
          description: vendors.description,
        })
        .from(vendors)
        .where(eq(vendors.status, "approved"))
        .orderBy(asc(vendors.name));
    },
    ["vendors"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getCategories() {
  return unstable_cache(
    async () => {
      return db
        .select({
          id: categories.id,
          slug: categories.slug,
          name: categories.name,
          path: categories.path,
          parentId: categories.parentId,
        })
        .from(categories)
        .orderBy(asc(categories.path));
    },
    ["categories"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getCategoryByPath(path: string) {
  return unstable_cache(
    async () => {
      const rows = await db
        .select({
          id: categories.id,
          slug: categories.slug,
          name: categories.name,
          path: categories.path,
          parentId: categories.parentId,
        })
        .from(categories)
        .where(eq(categories.path, path))
        .limit(1);

      return rows[0] ?? null;
    },
    ["category", path],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getStaticProductIds() {
  return unstable_cache(
    async () => {
      return db
        .select({ id: products.id })
        .from(products)
        .innerJoin(vendors, eq(products.vendorId, vendors.id))
        .where(
          and(
            eq(products.status, "published"),
            eq(vendors.status, "approved")
          )
        )
        .orderBy(desc(products.createdAt))
        .limit(5);
    },
    ["static-product-ids"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getTopLevelCategoryPaths() {
  return unstable_cache(
    async () => {
      return db
        .select({ path: categories.path })
        .from(categories)
        .where(sql`${categories.parentId} IS NULL`);
    },
    ["top-level-category-paths"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

export async function getPublishedProductSitemap() {
  return unstable_cache(
    async () => {
      return db
        .select({
          id: products.id,
          updatedAt: products.updatedAt,
        })
        .from(products)
        .innerJoin(vendors, eq(products.vendorId, vendors.id))
        .where(
          and(
            eq(products.status, "published"),
            eq(vendors.status, "approved")
          )
        );
    },
    ["product-sitemap"],
    {
      revalidate: CACHE_SECONDS,
      tags: ["products"],
    }
  )();
}

