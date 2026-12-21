/**
 * Real product photographs for CampusMart listings.
 * Files live in public/products; provenance in public/products/ATTRIBUTION.md.
 * Title rules run specific-before-generic so every listing shows a matching
 * photograph, with the category as fallback for vendor-created listings.
 * Extra photographs downloaded per group are merged from extra-photos.json.
 */
import extraPhotos from "./extra-photos.json";

const BASE_GROUPS: Record<string, string[]> = {
  books: ["/products/books-textbooks.jpg", "/products/books-open.jpg", "/products/books-reading.jpg", "/products/books-library.jpg", "/products/books-shelf.jpg", "/products/books-study.jpg"],
  math: ["/products/math-equations.jpg", "/products/books-textbooks.jpg"],
  physics: ["/products/books-textbooks.jpg", "/products/books-open.jpg"],
  computing: ["/products/computing-code.jpg", "/products/study-laptop.jpg", "/products/computing-book.jpg"],
  dsa: ["/products/computing-code.jpg", "/products/study-laptop.jpg"],
  os: ["/products/study-laptop.jpg", "/products/computing-code.jpg"],
  oop: ["/products/computing-book.jpg", "/products/computing-code.jpg"],
  swe: ["/products/study-laptop.jpg", "/products/web-development.jpg"],
  webBook: ["/products/web-development.jpg", "/products/computing-code.jpg"],
  ai: ["/products/ai-robot.jpg", "/products/ai-robot-2.jpg", "/products/computing-code.jpg"],
  vision: ["/products/photography-camera.jpg", "/products/ai-robot-2.jpg"],
  aiService: ["/products/web-development.jpg", "/products/computing-code.jpg", "/products/portfolio-workspace.jpg"],
  database: ["/products/database-servers.jpg"],
  networks: ["/products/networks-cables.jpg"],
  mechanics: ["/products/mechanics-gears.jpg"],
  electronics: ["/products/electronics-circuit.jpg"],
  digitalLogic: ["/products/electronics-circuit.jpg"],
  business: ["/products/business-desk.jpg", "/products/study-laptop.jpg", "/products/documents.jpg"],
  hoodie: ["/products/hoodie.jpg"],
  tshirt: ["/products/tshirt.jpg"],
  clothing: ["/products/hoodie.jpg", "/products/tshirt.jpg"],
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
  accessories: ["/products/backpack.jpg", "/products/notebook.jpg", "/products/desk-organizer.jpg"],
  logo: ["/products/design-studio.jpg"],
  presentation: ["/products/presentation.jpg", "/products/design-studio.jpg"],
  portfolio: ["/products/portfolio-workspace.jpg", "/products/web-development.jpg"],
  design: ["/products/design-studio.jpg", "/products/portfolio-workspace.jpg", "/products/presentation.jpg"],
  video: ["/products/video-editing.jpg"],
  development: ["/products/web-development.jpg", "/products/computing-code.jpg"],
  cv: ["/products/business-desk.jpg", "/products/documents.jpg"],
  documents: ["/products/documents.jpg"],
  photography: ["/products/photography-camera.jpg"],
  tutoring: ["/products/tutoring.jpg", "/products/books-open.jpg"],
  study: ["/products/study-laptop.jpg", "/products/books-open.jpg"],
};

const EXTRA = extraPhotos as Record<string, string[]>;
const PHOTO_GROUPS: Record<string, string[]> = { ...BASE_GROUPS };
for (const [group, files] of Object.entries(EXTRA)) {
  PHOTO_GROUPS[group] = [...new Set([...(PHOTO_GROUPS[group] ?? []), ...files])];
}

const TITLE_RULES: Array<[RegExp, string]> = [
  [/presentation design|slide deck|pitch deck/i, "presentation"],
  [/portfolio (website|site)/i, "portfolio"],
  [/logo design|brand identity|poster design|social media design|t-shirt graphic|ui design|infographic/i, "logo"],
  [/digital logic|logic design/i, "digitalLogic"],
  [/ai automation|chatbot|workflow automation/i, "aiService"],
  [/computer vision|image processing/i, "vision"],
  [/deep learning|machine learning|artificial intelligence/i, "ai"],
  [/web development service|website development|mobile app development|api development|e-commerce store|bug fixing|database design service|data analysis|semester project/i, "development"],
  [/web development handbook|html|css|javascript/i, "webBook"],
  [/cv writing|resume|linkedin/i, "cv"],
  [/assignment formatting|proofreading|lab report|research proposal/i, "documents"],
  [/engineering physics|university physics|electric circuits|signals and systems|physics/i, "physics"],
  [/calculus|linear algebra|engineering mathematics|probability|discrete mathematics|numerical analysis|statistics/i, "math"],
  [/database management|database|sql|dbms/i, "database"],
  [/computer networks|networking/i, "networks"],
  [/mechanics of materials|engineering mechanics|thermodynamics|fluid mechanics|statics|dynamics/i, "mechanics"],
  [/practical electronics|arduino|circuit/i, "electronics"],
  [/data structures|algorithms|compiler|automata/i, "dsa"],
  [/operating systems/i, "os"],
  [/object oriented|java|python programming|c\+\+ programming/i, "oop"],
  [/software engineering/i, "swe"],
  [/hoodie|varsity jacket/i, "hoodie"],
  [/t-shirt|polo shirt/i, "tshirt"],
  [/lab coat|cap$/i, "clothing"],
  [/backpack/i, "backpack"],
  [/notebook/i, "notebook"],
  [/wireless mouse/i, "mouse"],
  [/keyboard/i, "keyboard"],
  [/usb-c hub|usb hub/i, "usbHub"],
  [/desk organizer/i, "organizer"],
  [/water bottle/i, "bottle"],
  [/laptop stand|cooling pad/i, "laptopStand"],
  [/phone holder|phone stand/i, "phone"],
  [/earbuds|earphones|bluetooth speaker|webcam|power bank|hdmi/i, "earbuds"],
  [/calculator|geometry box|flash drive/i, "accessories"],
  [/video editing/i, "video"],
  [/photography/i, "photography"],
  [/tutoring|exam revision|interview preparation|presentation coaching/i, "tutoring"],
  [/marketing|accounting|microeconomics|business communication|entrepreneurship|human resource/i, "business"],
];

const CATEGORY_GROUPS: Record<string, string> = {
  "cat-books": "books", "cat-engineering": "books", "cat-mechanics": "mechanics",
  "cat-computing": "computing", "cat-mathematics": "math", "cat-physics": "physics",
  "cat-business": "business", "cat-merch": "accessories", "cat-clothing": "clothing",
  "cat-accessories": "accessories", "cat-electronics": "electronics",
  "cat-services": "design", "cat-design": "design", "cat-development": "development",
  "cat-academic": "tutoring",
  books: "books", engineering: "books", mechanics: "mechanics", computing: "computing",
  mathematics: "math", physics: "physics", business: "business", merch: "accessories",
  clothing: "clothing", accessories: "accessories", electronics: "electronics",
  services: "design", design: "design", development: "development", academic: "tutoring",
};

function hash(text: string): number {
  let value = 0;
  for (let i = 0; i < text.length; i++) value = (value * 31 + text.charCodeAt(i)) >>> 0;
  return value;
}

export function imageForProduct(title: string, categoryIdOrSlug = "", seedKey = title): string {
  const rule = TITLE_RULES.find(([pattern]) => pattern.test(title));
  const groupName = rule?.[1] ?? CATEGORY_GROUPS[categoryIdOrSlug] ?? "books";
  const group = PHOTO_GROUPS[groupName] ?? PHOTO_GROUPS.books!;
  return group[hash(seedKey) % group.length]!;
}

export const FALLBACK_PRODUCT_IMAGE = "/products/books-textbooks.jpg";
