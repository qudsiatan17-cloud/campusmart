/**
 * Real product photographs for seeded CampusMart listings.
 *
 * The JPEG files live in public/products so the catalogue works offline
 * during the demo and next/image can optimise them locally. They are
 * Pexels photographs (Pexels licence: free to use, attribution not
 * required); source photo IDs are listed in public/products/ATTRIBUTION.md
 * and can be re-downloaded with `npm run photos`.
 *
 * Assignment is deterministic: the product title is matched to a photo
 * group first (a hoodie always shows a hoodie), then the category is the
 * fallback for vendor-created listings without a recognised title.
 */

const PHOTO_GROUPS: Record<string, string[]> = {
  books: [
    "/products/books-library.jpg",
    "/products/books-open.jpg",
    "/products/books-reading.jpg",
    "/products/books-textbooks.jpg",
    "/products/books-shelf.jpg",
    "/products/books-study.jpg",
  ],
  math: ["/products/math-equations.jpg", "/products/books-textbooks.jpg"],
  computing: [
    "/products/computing-book.jpg",
    "/products/computing-code.jpg",
    "/products/study-laptop.jpg",
  ],
  ai: ["/products/ai-robot.jpg", "/products/ai-robot-2.jpg"],
  database: ["/products/database-servers.jpg"],
  networks: ["/products/networks-cables.jpg"],
  mechanics: ["/products/mechanics-gears.jpg"],
  electronics: ["/products/electronics-circuit.jpg"],
  business: ["/products/business-desk.jpg", "/products/study-laptop.jpg"],
  hoodie: ["/products/hoodie.jpg"],
  tshirt: ["/products/tshirt.jpg"],
  backpack: ["/products/backpack.jpg"],
  notebook: ["/products/notebook.jpg"],
  mouse: ["/products/mouse.jpg"],
  keyboard: ["/products/keyboard.jpg"],
  usbHub: ["/products/usb-hub.jpg"],
  organizer: ["/products/desk-organizer.jpg"],
  bottle: ["/products/water-bottle.jpg"],
  laptopStand: ["/products/laptop-stand.jpg"],
  phone: ["/products/phone-holder.jpg"],
  earbuds: ["/products/earbuds.jpg"],
  design: ["/products/design-studio.jpg", "/products/portfolio-workspace.jpg"],
  video: ["/products/video-editing.jpg"],
  development: ["/products/web-development.jpg", "/products/computing-code.jpg"],
  documents: ["/products/documents.jpg"],
  photography: ["/products/photography-camera.jpg"],
  presentation: ["/products/presentation.jpg"],
  tutoring: ["/products/tutoring.jpg", "/products/study-laptop.jpg"],
  study: ["/products/study-laptop.jpg", "/products/books-open.jpg"],
};

const TITLE_RULES: Array<[RegExp, string]> = [
  [/hoodie/i, "hoodie"],
  [/t-shirt/i, "tshirt"],
  [/backpack/i, "backpack"],
  [/notebook/i, "notebook"],
  [/wireless mouse/i, "mouse"],
  [/keyboard/i, "keyboard"],
  [/usb-c hub/i, "usbHub"],
  [/desk organizer/i, "organizer"],
  [/water bottle/i, "bottle"],
  [/laptop stand/i, "laptopStand"],
  [/phone holder/i, "phone"],
  [/earbuds/i, "earbuds"],
  [/logo design|presentation design/i, "design"],
  [/video editing/i, "video"],
  [/web development service|portfolio website/i, "development"],
  [/assignment formatting|cv writing/i, "documents"],
  [/photography/i, "photography"],
  [/ai automation|artificial intelligence|machine learning|deep learning|computer vision/i, "ai"],
  [/tutoring/i, "tutoring"],
  [/database/i, "database"],
  [/computer networks/i, "networks"],
  [/mechanics/i, "mechanics"],
  [/electronics|digital logic/i, "electronics"],
  [/calculus|linear algebra|engineering mathematics/i, "math"],
  [/data structures|operating systems|object oriented|software engineering|web development handbook/i, "computing"],
  [/engineering physics/i, "math"],
];

const CATEGORY_GROUPS: Record<string, string> = {
  "cat-books": "books",
  "cat-engineering": "books",
  "cat-mechanics": "mechanics",
  "cat-computing": "computing",
  "cat-business": "business",
  "cat-merch": "backpack",
  "cat-clothing": "hoodie",
  "cat-accessories": "backpack",
  "cat-electronics": "electronics",
  "cat-services": "design",
  "cat-design": "design",
  "cat-development": "development",
  "cat-academic": "tutoring",
  books: "books",
  merch: "backpack",
  services: "design",
};

/** Stable hash so the same product always gets the same photograph. */
function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i++) {
    value = (value * 31 + text.charCodeAt(i)) >>> 0;
  }
  return value;
}

export function imageForProduct(
  title: string,
  categoryIdOrSlug = "",
  seedKey = title,
): string {
  const rule = TITLE_RULES.find(([pattern]) => pattern.test(title));
  const groupName =
    rule?.[1] ?? CATEGORY_GROUPS[categoryIdOrSlug] ?? "books";
  const group = PHOTO_GROUPS[groupName] ?? PHOTO_GROUPS.books!;
  return group[hash(seedKey) % group.length]!;
}

export const FALLBACK_PRODUCT_IMAGE = "/products/books-library.jpg";
