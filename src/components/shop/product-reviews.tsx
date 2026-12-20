import { getProductReviews } from "@/db/queries";

export async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await getProductReviews(productId);
  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section>
      <div className="mb-5 mt-14 flex flex-wrap items-baseline gap-3">
        <h2 className="text-title">Reviews</h2>
        {average && (
          <p className="text-ink-muted">
            {average} out of 5, {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        )}
      </div>

      {!reviews.length ? (
        <div className="rounded-tile bg-canvas-alt p-6">
          <p className="font-semibold">No reviews for this listing yet</p>
          <p className="mt-1 text-ink-muted">
            Reserve it and collect your order, then come back to tell other students how it went.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-tile bg-canvas-alt p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold">{review.reviewer}</p>
                <p className="text-callout" aria-label={review.rating + " out of 5"}>
                  {"★".repeat(review.rating)}
                  <span className="text-ink-muted">{"★".repeat(5 - review.rating)}</span>
                </p>
              </div>
              <p className="mt-2">{review.body}</p>
              <p className="mt-2 text-caption text-ink-muted">
                {new Date(review.createdAt).toLocaleDateString("en-PK")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
