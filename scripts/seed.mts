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

const vendorNames = [
  "Campus Books", "Tech Hub", "Student Essentials",
  "Engineering Store", "Smart Gadgets", "Creative Corner",
  "Digital Services", "Academic Supplies", "Modern Living",
  "University Mart", "Code & Craft", "Design Studio",
  "Study Station", "Pro Electronics", "Campus Creators",
];

const productTitles = [
  "Engineering Mathematics",
  "Data Structures and Algorithms",
  "Introduction to Artificial Intelligence",
  "Database Management Systems",
  "Computer Networks",
  "Operating Systems",
  "Machine Learning Fundamentals",
  "Digital Logic Design",
  "Calculus and Analytical Geometry",
  "Software Engineering",
  "Mechanics of Materials",
  "Engineering Physics",
  "Object Oriented Programming",
  "Deep Learning with Python",
  "Computer Vision Essentials",
  "Linear Algebra",
  "Practical Electronics",
  "Web Development Handbook",
  "University Hoodie",
  "Campus Backpack",
  "Student Notebook",
  "Wireless Mouse",
  "Mechanical Keyboard",
  "USB-C Hub",
  "Desk Organizer",
  "Premium Water Bottle",
  "Custom University T-Shirt",
  "Laptop Stand",
  "Phone Holder",
  "Wireless Earbuds",
  "Logo Design Service",
  "Video Editing Package",
  "Web Development Service",
  "Assignment Formatting",
  "Portfolio Website Design",
  "Photography Service",
  "Presentation Design",
  "AI Automation Service",
  "CV Writing Service",
  "Tutoring Session",
];

const descriptions = [
  "A quality product designed for university students.",
  "Reliable and affordable, ideal for everyday campus use.",
  "Premium quality with practical features.",
  "A student-friendly option with excellent value.",
  "Designed to support learning and productivity.",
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

const productCategoryIds = [
  "cat-mechanics",
  "cat-computing",
  "cat-business",
  "cat-clothing",
  "cat-accessories",
  "cat-electronics",
  "cat-design",
  "cat-development",
  "cat-academic",
];

const demoPassword = process.env.SEED_DEMO_PASSWORD;
if (!demoPassword || demoPassword.length < 12) {
  throw new Error("Set SEED_DEMO_PASSWORD (12+ characters) before seeding.");
}

// Fixed bcrypt salt keeps the demo hash consistent between seed runs.
const passwordHash = await bcrypt.hash(
  demoPassword,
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
        name: "Demo Buyer",
        role: "buyer" as const,
        createdAt: BASE_DATE,
      },
      {
        id: "u-vendor-demo",
        email: "vendor@campusmart.test",
        passwordHash,
        name: "Demo Vendor",
        role: "vendor" as const,
        createdAt: BASE_DATE,
      },
      {
        id: "u-admin-demo",
        email: "admin@campusmart.test",
        passwordHash,
        name: "Demo Admin",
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

      const baseName = pick(vendorNames);

      vendorRows.push({
        id: `v-${String(i).padStart(4, "0")}`,
        ownerId,
        slug: `campus-vendor-${i}`,
        name: i === 1 ? "CampusMart Demo Store" : `${baseName} ${i}`,
        description:
          "A university marketplace seller offering products and services.",
        status: (i <= 50 ? "approved" : i <= 55 ? "pending" : "suspended") as
          | "approved"
          | "pending"
          | "suspended",
      });
    }

    await insertBatches(vendors, vendorRows, "vendors");

    // PRODUCTS: 2500

    const productRows = [];

    for (let i = 1; i <= 2500; i++) {
      const vendorNumber = ((i - 1) % 60) + 1;

      const title = pick(productTitles);

      productRows.push({
        id: `p-${String(i).padStart(5, "0")}`,
        vendorId: `v-${String(vendorNumber).padStart(4, "0")}`,
        categoryId: pick(productCategoryIds),
        title: `${title} #${i}`,
        description: pick(descriptions),
        priceCents: rand(500, 250000),
        stock: rand(0, 100),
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
