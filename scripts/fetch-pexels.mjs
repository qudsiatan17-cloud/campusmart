/**
 * Adds more real photographs per topic from the Pexels API (free key) and
 * improves them: resized to 1200 px wide, mild sharpen, optimised JPEG.
 *   1. Free key: https://www.pexels.com/api/  ->  put PEXELS_API_KEY=... in .env.local
 *   2. npm run photos:more
 * Writes public/products/<topic>-<n>.jpg, src/lib/extra-photos.json and
 * appends provenance to public/products/ATTRIBUTION.md. Safe to re-run.
 */
import { existsSync, readFileSync } from "node:fs";
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const key = process.env.PEXELS_API_KEY ?? env.match(/^PEXELS_API_KEY=(.+)$/m)?.[1]?.trim();
if (!key) throw new Error("Set PEXELS_API_KEY in .env.local (free at pexels.com/api).");

let sharp = null;
try { sharp = (await import("sharp")).default; } catch { console.warn("sharp missing: saving originals"); }

const TOPICS = {
  books: "stack of textbooks", math: "mathematics notes", computing: "programming laptop",
  ai: "artificial intelligence robot", database: "server room", networks: "network cables",
  mechanics: "engineering gears", electronics: "electronics circuit board", business: "office desk",
  hoodie: "hoodie", tshirt: "t-shirt folded", backpack: "student backpack", notebook: "notebook and pen",
  mouse: "computer mouse", keyboard: "keyboard", "usb-hub": "usb hub", "desk-organizer": "desk organizer",
  "water-bottle": "water bottle", "laptop-stand": "laptop stand", "phone-holder": "phone stand desk",
  earbuds: "wireless earbuds", design: "graphic design", video: "video editing", web: "web development",
  documents: "printing documents", portfolio: "portfolio workspace", photography: "camera photography",
  presentation: "presentation", tutoring: "tutoring students",
};
const PER_TOPIC = 4;

const out = path.join("public", "products");
await mkdir(out, { recursive: true });
const manifest = {};
let credits = "\n\n## Added photos (Pexels API)\n\n| File | Photographer | Page |\n| --- | --- | --- |\n";

for (const [slug, query] of Object.entries(TOPICS)) {
  const res = await fetch(
    `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=10&size=medium`,
    { headers: { Authorization: key } },
  );
  if (!res.ok) throw new Error(`Search "${query}" failed: HTTP ${res.status}`);
  const { photos } = await res.json();
  manifest[slug] = [];
  for (const photo of photos) {
    if (manifest[slug].length >= PER_TOPIC) break;
    if (photo.width < 1000 || photo.height < 1000) continue; // skip small or tiny photos
    const file = `${slug}-x${manifest[slug].length + 1}.jpg`;
    const bytes = Buffer.from(await (await fetch(photo.src.large2x)).arrayBuffer());
    const data = sharp
      ? await sharp(bytes).rotate().resize({ width: 1200, withoutEnlargement: true }).sharpen({ sigma: 0.6 }).jpeg({ quality: 82, mozjpeg: true }).toBuffer()
      : bytes;
    await writeFile(path.join(out, file), data);
    manifest[slug].push("/products/" + file);
    credits += `| ${file} | ${photo.photographer} | ${photo.url} |\n`;
  }
  console.log(slug.padEnd(16), manifest[slug].length, "photos");
}

await writeFile(path.join("src", "lib", "extra-photos.json"), JSON.stringify(manifest, null, 2));
await appendFile(path.join(out, "ATTRIBUTION.md"), credits);
console.log("Done. Next: wire extra-photos.json into src/lib/product-images.ts, then npm run db:images");
