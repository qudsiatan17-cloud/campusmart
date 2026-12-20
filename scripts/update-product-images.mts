/**
 * Points existing seeded product_images rows at the real photographs in
 * public/products, without reseeding (orders/reviews stay untouched).
 *   npm run db:images
 */
import dotenv from "dotenv";
import postgres from "postgres";
import { imageForProduct } from "../src/lib/product-images";

dotenv.config({ path: ".env.local" });
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) throw new Error("DATABASE_URL missing from .env.local");

const sql = postgres(DATABASE_URL, { max: 5, prepare: false });
const rows = await sql`
  SELECT p.id, p.title, p.category_id AS "categoryId"
  FROM products p ORDER BY p.id`;
let updated = 0;
for (const row of rows) {
  const url = imageForProduct(row.title, row.categoryId, row.id);
  const result = await sql`
    UPDATE product_images SET url = ${url}
    WHERE product_id = ${row.id} AND position = 0`;
  if (result.count === 0) {
    await sql`
      INSERT INTO product_images (id, product_id, url, position)
      VALUES (${"img-" + row.id}, ${row.id}, ${url}, 0)`;
  }
  updated++;
}
const summary = await sql`
  SELECT url, COUNT(*)::int AS n FROM product_images
  GROUP BY url ORDER BY n DESC`;
console.log(`Updated ${updated} products to real photographs.`);
for (const row of summary) console.log(row.n, row.url);
await sql.end();
