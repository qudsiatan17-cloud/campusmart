/**
 * Performance evidence (M4.1): N+1 query counts and keyset vs OFFSET timing
 * on the seeded database. Run with `npm run perf:evidence`.
 * Read-only: it never writes.
 */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not configured");
const sql = postgres(url, { max: 5, prepare: false });

async function timed(label: string, run: () => Promise<unknown>) {
  const started = performance.now();
  const result = await run();
  const ms = performance.now() - started;
  console.log(label + ": " + ms.toFixed(2) + " ms");
  return result;
}

async function main() {
  // --- N+1: catalogue page of 20 products with their first image ---------
  const page = await sql`
    SELECT p.id, p.title FROM products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE p.status = 'published' AND v.status = 'approved'
    ORDER BY p.created_at DESC, p.id ASC LIMIT 20`;

  let naiveQueries = 1;
  await timed("N+1 naive (1 + 20 image queries)", async () => {
    for (const row of page) {
      naiveQueries += 1;
      await sql`SELECT url FROM product_images WHERE product_id = ${row.id} ORDER BY position LIMIT 1`;
    }
  });
  console.log("  queries issued: " + naiveQueries);

  let batchedQueries = 1;
  await timed("Batched (1 + 1 image query, as in getProducts)", async () => {
    batchedQueries += 1;
    const ids = page.map((r) => r.id);
    await sql`SELECT product_id, url FROM product_images WHERE product_id = ANY(${ids}) ORDER BY position`;
  });
  console.log("  queries issued: " + batchedQueries);

  // --- Keyset vs OFFSET at a deep page ------------------------------------
  const deep = 1800;
  await timed("OFFSET deep page (LIMIT 20 OFFSET " + deep + ")", async () => {
    await sql`
      SELECT p.id, p.title, p.created_at FROM products p
      JOIN vendors v ON v.id = p.vendor_id
      WHERE p.status = 'published' AND v.status = 'approved'
      ORDER BY p.created_at DESC, p.id ASC LIMIT 20 OFFSET ${deep}`;
  });

  const cursorRows = await sql`
    SELECT p.id, p.created_at FROM products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE p.status = 'published' AND v.status = 'approved'
    ORDER BY p.created_at DESC, p.id ASC LIMIT 1 OFFSET ${deep - 1}`;
  const cursor = cursorRows[0];

  await timed("Keyset deep page (cursor at row " + deep + ")", async () => {
    await sql`
      SELECT p.id, p.title, p.created_at FROM products p
      JOIN vendors v ON v.id = p.vendor_id
      WHERE p.status = 'published' AND v.status = 'approved'
        AND (p.created_at < ${cursor.created_at}
             OR (p.created_at = ${cursor.created_at} AND p.id > ${cursor.id}))
      ORDER BY p.created_at DESC, p.id ASC LIMIT 20`;
  });

  // --- Search --------------------------------------------------------------
  await timed("Search ILIKE '%calculus%'", async () => {
    await sql`
      SELECT p.id, p.title FROM products p
      JOIN vendors v ON v.id = p.vendor_id
      WHERE p.status = 'published' AND v.status = 'approved'
        AND p.title ILIKE '%calculus%'
      ORDER BY p.created_at DESC LIMIT 21`;
  });

  await sql.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
