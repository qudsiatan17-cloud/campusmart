// Generates the soft "Apple-style" gradient artwork used for the hero and as product-image
// placeholders. Run with:  npm run placeholders
// The generated .webp files are committed, so you only re-run this if you change the colours.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "placeholders");
await mkdir(outDir, { recursive: true });

/** A blurred cloud of coloured glows on a near-white base. */
function glowSvg({ width, height, base, blobs, blur }) {
  const defs = blobs
    .map(
      (b, i) => `<radialGradient id="g${i}"><stop offset="0%" stop-color="${b.color}" stop-opacity="${b.opacity ?? 0.9}"/><stop offset="100%" stop-color="${b.color}" stop-opacity="0"/></radialGradient>`,
    )
    .join("");
  const circles = blobs
    .map((b, i) => `<circle cx="${b.x * width}" cy="${b.y * height}" r="${b.r * Math.min(width, height)}" fill="url(#g${i})"/>`)
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>${defs}<filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>
    <rect width="100%" height="100%" fill="${base}"/>
    <g filter="url(#blur)">${circles}</g>
  </svg>`);
}

async function write(name, svg) {
  const file = path.join(outDir, name);
  await sharp(svg).webp({ quality: 82 }).toFile(file);
  console.log("wrote", path.relative(process.cwd(), file));
}

// Hero (2400x1200): blue → indigo → teal with a warm pink accent.
await write(
  "hero.webp",
  glowSvg({
    width: 2400,
    height: 1200,
    base: "#f5f5f7",
    blur: 70,
    blobs: [
      { x: 0.22, y: 0.55, r: 0.55, color: "#0071e3" },
      { x: 0.5, y: 0.35, r: 0.5, color: "#5e5ce6" },
      { x: 0.78, y: 0.6, r: 0.5, color: "#64d2ff" },
      { x: 0.62, y: 0.95, r: 0.4, color: "#ff6482", opacity: 0.7 },
      { x: 0.35, y: 0.05, r: 0.35, color: "#bf5af2", opacity: 0.6 },
    ],
  }),
);

// Four square tiles, one hue family each (used for categories / product placeholders).
const tiles = {
  "tile-blue.webp": ["#0071e3", "#64d2ff", "#5e5ce6"],
  "tile-green.webp": ["#30d158", "#64d2ff", "#a6e3b0"],
  "tile-orange.webp": ["#ff9f0a", "#ff6482", "#ffd60a"],
  "tile-purple.webp": ["#bf5af2", "#5e5ce6", "#ff6482"],
};
for (const [name, [a, b, c]] of Object.entries(tiles)) {
  await write(
    name,
    glowSvg({
      width: 1200,
      height: 1200,
      base: "#f5f5f7",
      blur: 60,
      blobs: [
        { x: 0.3, y: 0.35, r: 0.5, color: a },
        { x: 0.75, y: 0.55, r: 0.45, color: b },
        { x: 0.45, y: 0.95, r: 0.4, color: c, opacity: 0.7 },
      ],
    }),
  );
}
