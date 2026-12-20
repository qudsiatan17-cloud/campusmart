import type { MetadataRoute } from "next";
import {
  getCategories,
  getPublishedProductSitemap,
  getVendors,
} from "@/db/queries";

export const revalidate = 3600;

const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, vendors, categories] = await Promise.all([
    getPublishedProductSitemap(),
    getVendors(),
    getCategories(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: "daily", priority: 1 },
    { url: BASE_URL + "/products", changeFrequency: "daily", priority: 0.9 },
    { url: BASE_URL + "/vendors", changeFrequency: "weekly", priority: 0.7 },
  ];

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: BASE_URL + "/products/" + product.id,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const vendorPages: MetadataRoute.Sitemap = vendors.map((vendor) => ({
    url: BASE_URL + "/vendors/" + vendor.slug,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: BASE_URL + "/categories/" + category.path,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [
    ...staticPages,
    ...productPages,
    ...vendorPages,
    ...categoryPages,
  ];
}

