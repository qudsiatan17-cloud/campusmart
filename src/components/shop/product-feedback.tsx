"use client";

import { useSearchParams } from "next/navigation";

const MESSAGES: Record<string, string> = {
  "out-of-stock":
    "Sorry, that item just sold out or there is not enough stock for that quantity.",
  "buyer-only": "Only buyer accounts can reserve, save or review listings.",
  "review-invalid": "Please choose a rating from 1 to 5 and write a short review.",
  "review-not-eligible":
    "You can review a product after your order for it is completed.",
  "review-duplicate": "You have already reviewed this product.",
};

/**
 * Shows the ?error= message left by a Server Action redirect. It reads the
 * query string on the client (inside Suspense) so the product page itself
 * stays static/ISR instead of becoming dynamic.
 */
export function ProductFeedback() {
  const params = useSearchParams();
  const error = params.get("error");
  if (!error || !(error in MESSAGES)) return null;
  return (
    <p
      role="alert"
      className="mb-5 rounded-tile bg-canvas-alt px-4 py-3 text-callout"
    >
      {MESSAGES[error]}
    </p>
  );
}
