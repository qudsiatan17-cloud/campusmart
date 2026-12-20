/**
 * Downloads the real seeded product photographs from Pexels into
 * public/products. Run once after cloning if the photos are missing:
 *   npm run photos
 * Pexels licence: free to use, attribution not required. Source IDs are
 * also listed in public/products/ATTRIBUTION.md.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const PHOTOS = {
  "books-library": 256541,
  "books-open": 9158503,
  "books-reading": 4769474,
  "books-textbooks": 6958537,
  "books-shelf": 8199765,
  "books-study": 9572637,
  "math-equations": 5184946,
  "computing-book": 1181297,
  "computing-code": 1181281,
  "ai-robot": 8566472,
  "ai-robot-2": 8294625,
  "database-servers": 4508751,
  "networks-cables": 5073493,
  "mechanics-gears": 7568427,
  "electronics-circuit": 1448561,
  "business-desk": 8296946,
  hoodie: 7763191,
  tshirt: 18257675,
  backpack: 5330722,
  notebook: 5588395,
  mouse: 33402740,
  keyboard: 6804466,
  "usb-hub": 4195399,
  "desk-organizer": 7681213,
  "water-bottle": 11860559,
  "laptop-stand": 4030585,
  "phone-holder": 3944403,
  earbuds: 3921817,
  "design-studio": 4348401,
  "video-editing": 8100060,
  "web-development": 12899188,
  documents: 7054757,
  "portfolio-workspace": 326501,
  "photography-camera": 16074866,
  presentation: 8761336,
  tutoring: 5306439,
  "study-laptop": 8199252,
};

const outDir = path.join(process.cwd(), "public", "products");
await mkdir(outDir, { recursive: true });

for (const [name, id] of Object.entries(PHOTOS)) {
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 CampusMart photo setup" },
  });
  if (!response.ok) {
    throw new Error(`Failed ${name} (${id}): HTTP ${response.status}`);
  }
  const original = Buffer.from(await response.arrayBuffer());
  // Improve: upright, max 1400 px wide, gentle sharpening, optimised JPEG.
  const bytes = await sharp(original).rotate().resize({ width: 1400, withoutEnlargement: true }).sharpen({ sigma: 0.6 }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  await writeFile(path.join(outDir, `${name}.jpg`), bytes);
  console.log(`${name}.jpg  ${bytes.length} bytes  (Pexels ${id})`);
}
console.log(`Downloaded ${Object.keys(PHOTOS).length} real product photographs.`);
