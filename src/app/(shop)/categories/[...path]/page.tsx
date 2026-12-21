import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/shop/catalog";
import {
  getCategories,
  getCategoryByPath,
  getProducts,
  getTopLevelCategoryPaths,
} from "@/db/queries";

export const revalidate = 60;

type Props = {
  params: Promise<{ path: string[] }>;
};

export async function generateStaticParams() {
  const rows = await getTopLevelCategoryPaths();

  return rows.map((row) => ({
    path: row.path.split("/"),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const category = await getCategoryByPath(path.join("/"));

  if (!category) return { title: "Category not found" };

  return {
    title: category.name,
    description: "Browse " + category.name + " listings on CampusMart.",
  };
}

export default async function CategoryPage({ params }: Props) {
  const { path } = await params;
  const categoryPath = path.join("/");
  const category = await getCategoryByPath(categoryPath);

  if (!category) notFound();

  const result = await getProducts({
    category: category.slug,
    limit: 50,
  });

  const allCategories = await getCategories();

  const children = allCategories.filter(
    (item) => item.parentId === category.id
  );

  return (
    <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 lg:px-8">
      <h1 className="text-headline">{category.name}</h1>

      <p className="mb-5 text-ink-muted">
        {categoryPath.split("/").join(" / ")}
      </p>

      {children.length > 0 && (
        <nav aria-label="Subcategories" className="mb-7 flex flex-wrap gap-3">
          {children.map((child) => (
            <a
              key={child.id}
              href={"/categories/" + child.path}
              className="rounded-pill bg-canvas-alt px-4 py-2"
            >
              {child.name}
            </a>
          ))}
        </nav>
      )}

      <ProductGrid items={result.items} />
    </main>
  );
}

