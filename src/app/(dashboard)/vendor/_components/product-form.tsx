import { getCategories } from "@/db/queries";
import { formatRupees } from "@/lib/validation";

type ProductValues = {
  id?: string;
  title: string;
  description: string;
  categoryId: string;
  priceCents: number;
  stock: number;
  status: "draft" | "published";
};

const field = "mt-1 h-11 w-full rounded-field border border-edge px-3";

/**
 * Shared create/edit product form. A Server Component: the form posts
 * straight to a Server Action, so it works without client JavaScript.
 * Validation is repeated on the server with Zod (M3.3).
 */
export async function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (formData: FormData) => Promise<void>;
  product?: ProductValues;
  submitLabel: string;
}) {
  const categories = await getCategories();

  return (
    <form action={action} className="mt-6 max-w-2xl space-y-4">
      {product?.id && (
        <input type="hidden" name="productId" value={product.id} />
      )}

      <label className="block text-callout">
        Title
        <input
          name="title"
          required
          minLength={3}
          maxLength={160}
          defaultValue={product?.title ?? ""}
          className={field}
        />
      </label>

      <label className="block text-callout">
        Description
        <textarea
          name="description"
          required
          minLength={10}
          maxLength={4000}
          rows={5}
          defaultValue={product?.description ?? ""}
          className="mt-1 w-full rounded-field border border-edge px-3 py-2"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-callout">
          Category
          <select
            name="categoryId"
            required
            defaultValue={product?.categoryId ?? ""}
            className={field}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.path}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-callout">
          Status
          <select
            name="status"
            defaultValue={product?.status ?? "draft"}
            className={field}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <label className="block text-callout">
          Price (Rs)
          <input
            name="priceRupees"
            type="number"
            required
            min={0}
            step="0.01"
            defaultValue={
              product ? (product.priceCents / 100).toFixed(2) : ""
            }
            className={field}
          />
          {product && (
            <span className="mt-1 block text-caption text-ink-muted">
              Currently {formatRupees(product.priceCents)}
            </span>
          )}
        </label>

        <label className="block text-callout">
          Stock
          <input
            name="stock"
            type="number"
            required
            min={0}
            step={1}
            defaultValue={product?.stock ?? 1}
            className={field}
          />
        </label>
      </div>

      <label className="block text-callout">
        Images (up to 5, JPEG/PNG/WebP/AVIF, 2 MB each)
        <input
          name="images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="mt-1 block w-full text-callout"
        />
      </label>

      <button
        type="submit"
        className="inline-flex h-12 items-center rounded-pill bg-accent px-7 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press"
      >
        {submitLabel}
      </button>
    </form>
  );
}
