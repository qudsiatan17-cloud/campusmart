import type { PgTable } from "drizzle-orm/pg-core";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";

import {
  users,
  vendors,
  categories,
  products,
  productImages,
  orders,
  orderItems,
  reviews,
  wishlistItems,
} from "../src/db/schema";
import { imageForProduct } from "../src/lib/product-images";
import { CATALOG, VENDOR_PROFILES } from "./seed-catalog";

dotenv.config({ path: ".env.local" });

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL missing from .env.local");
}

const client = postgres(DATABASE_URL, {
  max: 5,
  prepare: false,
});

const db = drizzle(client);

const BATCH_SIZE = 500;
const BASE_DATE = new Date("2026-01-01T00:00:00.000Z");

// Deterministic pseudo-random generator.

function createRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const random = createRandom(20261217);

function rand(min: number, max: number) {
  return Math.floor(random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[rand(0, items.length - 1)]!;
}

function dateAt(days: number) {
  return new Date(
    BASE_DATE.getTime() + days * 24 * 60 * 60 * 1000
  );
}

async function insertBatches<T>(
  table: PgTable,
  rows: T[],
  label: string
) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(table).values(
      rows.slice(i, i + BATCH_SIZE) as Record<string, unknown>[]
    );
  }

  console.log(`Inserted ${rows.length} ${label}`);
}

const firstNames = [
  "Ali", "Ahmed", "Hassan", "Usman", "Hamza",
  "Fatima", "Ayesha", "Zainab", "Maryam", "Sara",
  "Bilal", "Umar", "Abdullah", "Mariam", "Areeba",
  "Saad", "Hira", "Zoya", "Danish", "Ibrahim",
];

const lastNames = [
  "Khan", "Farooq", "Malik", "Sheikh", "Ahmed",
  "Butt", "Qureshi", "Raza", "Hussain", "Shah",
  "Abbasi", "Siddiqui", "Javed", "Iqbal", "Ali",
];


const reviewTexts = [
  "Excellent quality and exactly as described.",
  "Very useful for university students.",
  "Good value for money. Recommended.",
  "The product exceeded my expectations.",
  "Great experience. Would purchase again.",
  "Fast service and good communication.",
  "Quality is impressive for the price.",
  "Highly recommended for campus use.",
];

const reviewRatings = [3, 4, 4, 4, 5, 5, 5];

const categoryRows = [
  {
    id: "cat-books",
    parentId: null,
    slug: "books",
    name: "Books",
    path: "books",
  },
  {
    id: "cat-engineering",
    parentId: "cat-books",
    slug: "engineering",
    name: "Engineering",
    path: "books/engineering",
  },
  {
    id: "cat-mechanics",
    parentId: "cat-engineering",
    slug: "mechanics",
    name: "Mechanics",
    path: "books/engineering/mechanics",
  },
  {
    id: "cat-computing",
    parentId: "cat-engineering",
    slug: "computing",
    name: "Computing",
    path: "books/engineering/computing",
  },
  {
    id: "cat-mathematics",
    parentId: "cat-engineering",
    slug: "mathematics",
    name: "Mathematics",
    path: "books/engineering/mathematics",
  },
  {
    id: "cat-physics",
    parentId: "cat-engineering",
    slug: "physics",
    name: "Physics",
    path: "books/engineering/physics",
  },
  {
    id: "cat-business",
    parentId: "cat-books",
    slug: "business",
    name: "Business",
    path: "books/business",
  },
  {
    id: "cat-merch",
    parentId: null,
    slug: "merch",
    name: "Merch",
    path: "merch",
  },
  {
    id: "cat-clothing",
    parentId: "cat-merch",
    slug: "clothing",
    name: "Clothing",
    path: "merch/clothing",
  },
  {
    id: "cat-accessories",
    parentId: "cat-merch",
    slug: "accessories",
    name: "Accessories",
    path: "merch/accessories",
  },
  {
    id: "cat-electronics",
    parentId: "cat-merch",
    slug: "electronics",
    name: "Electronics",
    path: "merch/electronics",
  },
  {
    id: "cat-services",
    parentId: null,
    slug: "services",
    name: "Services",
    path: "services",
  },
  {
    id: "cat-design",
    parentId: "cat-services",
    slug: "design",
    name: "Design Services",
    path: "services/design",
  },
  {
    id: "cat-development",
    parentId: "cat-services",
    slug: "development",
    name: "Development Services",
    path: "services/development",
  },
  {
    id: "cat-academic",
    parentId: "cat-services",
    slug: "academic",
    name: "Academic Services",
    path: "services/academic",
  },
];


const seedPassword = process.env.SEED_DEMO_PASSWORD;
if (!seedPassword || seedPassword.length < 12) {
  throw new Error("Set SEED_DEMO_PASSWORD (12+ characters) before seeding.");
}

// Fixed bcrypt salt keeps the seed hash consistent between runs.
const passwordHash = await bcrypt.hash(
  seedPassword,
  "$2b$10$abcdefghijklmnopqrstuu"
);

async function seed() {
  console.log("Starting CampusMart database seed...");

  try {
    await db.execute(sql`SELECT 1`);

    // Clear data in dependency order.
    await db.delete(wishlistItems);
    await db.delete(reviews);
    await db.delete(orderItems);
    await db.delete(orders);
    await db.delete(productImages);
    await db.delete(products);
    await db.delete(vendors);
    await db.delete(categories);
    await db.delete(users);

    console.log("Existing seed data cleared.");

    // USERS: 600

    const userRows = [];

    userRows.push(
      {
        id: "u-buyer-demo",
        email: "buyer@campusmart.test",
        passwordHash,
        name: "Campus Buyer",
        role: "buyer" as const,
        createdAt: BASE_DATE,
      },
      {
        id: "u-vendor-demo",
        email: "vendor@campusmart.test",
        passwordHash,
        name: "Campus Vendor",
        role: "vendor" as const,
        createdAt: BASE_DATE,
      },
      {
        id: "u-admin-demo",
        email: "admin@campusmart.test",
        passwordHash,
        name: "Campus Admin",
        role: "admin" as const,
        createdAt: BASE_DATE,
      }
    );

    for (let i = 4; i <= 600; i++) {
      const first = pick(firstNames);
      const last = pick(lastNames);

      userRows.push({
        id: `u-${String(i).padStart(4, "0")}`,
        email: `student${i}@campusmart.test`,
        passwordHash,
        name: `${first} ${last}`,
        role: (i <= 62 ? "vendor" : "buyer") as
          | "buyer"
          | "vendor",
        createdAt: dateAt(rand(0, 300)),
      });
    }

    await insertBatches(users, userRows, "users");

    // CATEGORIES

    await db.insert(categories).values(categoryRows);

    console.log(`Inserted ${categoryRows.length} categories`);

    // VENDORS: 60

    const vendorRows = [];

    for (let i = 1; i <= 60; i++) {
      const ownerId =
        i === 1
          ? "u-vendor-demo"
          : `u-${String(i + 2).padStart(4, "0")}`;

      const [vendorName, vendorDescription] = VENDOR_PROFILES[i - 1]!;

      vendorRows.push({
        id: `v-${String(i).padStart(4, "0")}`,
        ownerId,
        slug: vendorName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: vendorName,
        description: vendorDescription,
        status: (i <= 50 ? "approved" : i <= 55 ? "pending" : "suspended") as
          | "approved"
          | "pending"
          | "suspended",
      });
    }

    await insertBatches(vendors, vendorRows, "vendors");

    // PRODUCTS: 2500

    const productRows = [];

    const conditionNotes = [
      "Pickup from campus is available the same day.",
      "Checked before listing and ready to reserve.",
      "Message the vendor for more photos or details.",
      "Popular with students this semester.",
      "Reserved items are held for 24 hours.",
      "Bundle discounts available on multiple items.",
    ];

    for (let i = 1; i <= 2500; i++) {
      const vendorNumber = ((i - 1) % 60) + 1;
      const entry = CATALOG[(i - 1) % CATALOG.length]!;
      const round = Math.floor((i - 1) / CATALOG.length);
      const variant = entry.variants[round % entry.variants.length]!;
      const priceRs = Math.round(rand(entry.minRs, entry.maxRs) / 10) * 10;

      productRows.push({
        id: `p-${String(i).padStart(5, "0")}`,
        vendorId: `v-${String(vendorNumber).padStart(4, "0")}`,
        categoryId: entry.categoryId,
        title: `${entry.title} — ${variant}`,
        description: `${entry.blurb} ${conditionNotes[(i + round) % conditionNotes.length]}`,
        priceCents: priceRs * 100,
        stock: rand(1, 60),
        status: (i % 8 === 0 ? "draft" : "published") as
          | "draft"
          | "published",
        createdAt: dateAt(rand(0, 300)),
        updatedAt: dateAt(rand(0, 300)),
      });
    }

    await insertBatches(products, productRows, "products");

    // PRODUCT IMAGES

    const imageRows = [];

    for (let i = 1; i <= 2500; i++) {
      imageRows.push({
        id: `img-${String(i).padStart(5, "0")}`,
        productId: `p-${String(i).padStart(5, "0")}`,
        // Real photograph matched to the product title/category
        // (public/products, see src/lib/product-images.ts).
        url: imageForProduct(
          productRows[i - 1]!.title,
          productRows[i - 1]!.categoryId,
          productRows[i - 1]!.id
        ),
        position: 0,
      });
    }

    await insertBatches(
      productImages,
      imageRows,
      "product images"
    );

    // ORDERS: 6000

    const orderRows = [];
    const orderItemRows = [];

    const buyerIds = [
      "u-buyer-demo",
      ...Array.from({ length: 538 }, (_, i) =>
        `u-${String(i + 63).padStart(4, "0")}`
      ),
    ];

    const productPriceMap = new Map(
      productRows.map((product) => [
        product.id,
        product.priceCents,
      ])
    );

    const completedPairs = new Set<string>();

    for (let i = 1; i <= 6000; i++) {
      const orderId = `o-${String(i).padStart(5, "0")}`;
      const buyerId = pick(buyerIds);

      const status = pick([
        "completed",
        "completed",
        "completed",
        "confirmed",
        "reserved",
        "cancelled",
      ] as const);

      const itemCount = rand(1, 3);
      const selectedProducts = new Set<number>();

      while (selectedProducts.size < itemCount) {
        selectedProducts.add(rand(1, 2500));
      }

      let totalCents = 0;

      for (const productNumber of selectedProducts) {
        const productId =
          `p-${String(productNumber).padStart(5, "0")}`;

        const quantity = rand(1, 3);
        const unitPriceCents = productPriceMap.get(productId)!;

        totalCents += quantity * unitPriceCents;

        orderItemRows.push({
          id: `oi-${String(orderItemRows.length + 1).padStart(6, "0")}`,
          orderId,
          productId,
          quantity,
          unitPriceCents,
        });

        // Reviews are only generated from completed purchases.
        if (status === "completed") {
          completedPairs.add(`${buyerId}|${productId}`);
        }
      }

      orderRows.push({
        id: orderId,
        buyerId,
        status,
        totalCents,
        createdAt: dateAt(rand(0, 300)),
      });
    }

    await insertBatches(orders, orderRows, "orders");

    await insertBatches(
      orderItems,
      orderItemRows,
      "order items"
    );

    // REVIEWS: only buyers with completed orders can review.
    // Composite uniqueness is guaranteed before insertion.

    const reviewRows = [];
    let reviewNumber = 0;

    for (const pair of completedPairs) {
      if (random() > 0.22) continue;

      const [userId, productId] = pair.split("|");

      reviewNumber++;

      reviewRows.push({
        id: `r-${String(reviewNumber).padStart(6, "0")}`,
        userId: userId!,
        productId: productId!,
        rating: pick(reviewRatings),
        body: pick(reviewTexts),
        createdAt: dateAt(rand(0, 300)),
      });
    }

    await insertBatches(reviews, reviewRows, "reviews");

    // WISHLIST: deterministic sample, no duplicate pairs.

    const wishlistRows = [];

    for (let i = 1; i <= 1200; i++) {
      wishlistRows.push({
        userId: pick(buyerIds),
        productId: `p-${String(rand(1, 2500)).padStart(5, "0")}`,
      });
    }

    const uniqueWishlist = Array.from(
      new Map(
        wishlistRows.map((item) => [
          `${item.userId}|${item.productId}`,
          item,
        ])
      ).values()
    );

    await insertBatches(
      wishlistItems,
      uniqueWishlist,
      "wishlist items"
    );

    // VERIFY COUNTS

    const counts = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM vendors) AS vendors,
        (SELECT COUNT(*) FROM categories) AS categories,
        (SELECT COUNT(*) FROM products) AS products,
        (SELECT COUNT(*) FROM product_images) AS product_images,
        (SELECT COUNT(*) FROM orders) AS orders,
        (SELECT COUNT(*) FROM order_items) AS order_items,
        (SELECT COUNT(*) FROM reviews) AS reviews,
        (SELECT COUNT(*) FROM wishlist_items) AS wishlist_items
    `);

    console.log("\\n==================================");
    console.log("CAMPUSMART DATABASE SEEDED");
    console.log("==================================");
    console.table(counts);

    console.log("\\nDEMO ACCOUNTS");
    console.log("----------------------------------");
    console.log("Buyer:  buyer@campusmart.test");
    console.log("Vendor: vendor@campusmart.test");
    console.log("Admin:  admin@campusmart.test");
    console.log("Password: (value of SEED_DEMO_PASSWORD)");
    console.log("----------------------------------");
    console.log("Database seed completed successfully.");
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error("Database seeding failed:", error);
  process.exitCode = 1;
});
