import type { AnyPgColumn } from "drizzle-orm/pg-core";
import {
  pgTable,
  pgEnum,
  text,
  integer,
  timestamp,
  uniqueIndex,
  index,
  primaryKey,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ENUMS

export const userRoleEnum = pgEnum("user_role", [
  "buyer",
  "vendor",
  "admin",
]);

export const vendorStatusEnum = pgEnum("vendor_status", [
  "pending",
  "approved",
  "suspended",
]);

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "published",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "reserved",
  "confirmed",
  "completed",
  "cancelled",
]);

// USERS

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    role: userRoleEnum("role").notNull().default("buyer"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    index("users_role_idx").on(table.role),
  ]
);

// VENDORS

export const vendors = pgTable(
  "vendors",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    status: vendorStatusEnum("status")
      .notNull()
      .default("pending"),
  },
  (table) => [
    uniqueIndex("vendors_slug_unique").on(table.slug),
    index("vendors_owner_id_idx").on(table.ownerId),
    index("vendors_status_idx").on(table.status),
  ]
);

// CATEGORIES

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    parentId: text("parent_id").references(
      (): AnyPgColumn => categories.id,
      { onDelete: "set null" }
    ),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    path: text("path").notNull(),
  },
  (table) => [
    uniqueIndex("categories_slug_unique").on(table.slug),
    index("categories_parent_id_idx").on(table.parentId),
    index("categories_path_idx").on(table.path),
  ]
);

// PRODUCTS

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    vendorId: text("vendor_id")
      .notNull()
      .references(() => vendors.id, { onDelete: "restrict" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    priceCents: integer("price_cents").notNull(),
    stock: integer("stock").notNull().default(0),
    status: productStatusEnum("status")
      .notNull()
      .default("draft"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("products_vendor_id_idx").on(table.vendorId),
    index("products_category_id_idx").on(table.categoryId),
    // M4.1: composite partial indexes matching the catalogue queries
    // (published only, newest first / price order, keyset tie-break on id).
    index("products_published_newest_idx")
      .on(sql`${table.createdAt} DESC NULLS FIRST`, table.id)
      .where(sql`${table.status} = 'published'`),
    index("products_published_price_idx")
      .on(table.priceCents, table.id)
      .where(sql`${table.status} = 'published'`),
    // Trigram GIN index so ILIKE '%term%' search can use an index.
    index("products_title_trgm_idx").using(
      "gin",
      sql`${table.title} gin_trgm_ops`
    ),
    check(
      "products_stock_nonnegative",
      sql`${table.stock} >= 0`
    ),
    check(
      "products_price_nonnegative",
      sql`${table.priceCents} >= 0`
    ),
  ]
);

// PRODUCT IMAGES

export const productImages = pgTable(
  "product_images",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    position: integer("position").notNull().default(0),
  },
  (table) => [
    index("product_images_product_id_idx").on(table.productId),
  ]
);

// ORDERS

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    buyerId: text("buyer_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: orderStatusEnum("status")
      .notNull()
      .default("reserved"),
    totalCents: integer("total_cents").notNull(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    index("orders_status_idx").on(table.status),
    index("orders_created_at_idx").on(table.createdAt),
    // Buyer order history: WHERE buyer_id = ? ORDER BY created_at DESC.
    index("orders_buyer_created_idx").on(
      table.buyerId,
      sql`${table.createdAt} DESC NULLS FIRST`
    ),
    check(
      "orders_total_nonnegative",
      sql`${table.totalCents} >= 0`
    ),
  ]
);

// ORDER ITEMS

export const orderItems = pgTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    quantity: integer("quantity").notNull(),
    unitPriceCents: integer("unit_price_cents").notNull(),
  },
  (table) => [
    index("order_items_order_id_idx").on(table.orderId),
    index("order_items_product_id_idx").on(table.productId),
    check(
      "order_items_quantity_positive",
      sql`${table.quantity} > 0`
    ),
    check(
      "order_items_unit_price_nonnegative",
      sql`${table.unitPriceCents} >= 0`
    ),
  ]
);

// REVIEWS

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("reviews_product_user_unique").on(
      table.productId,
      table.userId
    ),
    index("reviews_user_id_idx").on(table.userId),
    // Product reviews: WHERE product_id = ? ORDER BY created_at DESC.
    index("reviews_product_created_idx").on(
      table.productId,
      sql`${table.createdAt} DESC NULLS FIRST`
    ),
    check(
      "reviews_rating_range",
      sql`${table.rating} BETWEEN 1 AND 5`
    ),
  ]
);

// WISHLIST

export const wishlistItems = pgTable(
  "wishlist_items",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.productId],
    }),
    index("wishlist_product_id_idx").on(table.productId),
  ]
);

// INFERRED TYPES

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Vendor = typeof vendors.$inferSelect;
export type NewVendor = typeof vendors.$inferInsert;

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type ProductImage = typeof productImages.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Review = typeof reviews.$inferSelect;
