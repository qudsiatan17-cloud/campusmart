/** Site-wide constants used by metadata, sitemap, robots and structured data. */
export const siteConfig = {
  name: "CampusMart",
  tagline: "The campus marketplace",
  description:
    "Buy, sell and reserve products and services from student societies, student-run shops and individual sellers on campus.",
  // NEXT_PUBLIC_ variables are inlined at build time and are safe to expose.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
