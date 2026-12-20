/**
 * Unit tests (NFR testing): run with `npm test`
 * (tsx --conditions=react-server --test tests/unit.test.mts).
 * Pure logic only: redirect safety, session tokens, money, cursor codec,
 * validation schemas, upload rules and slug generation.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

process.env.SESSION_SECRET =
  process.env.SESSION_SECRET ?? "test-secret-at-least-32-characters-long";

const { isSafeRedirect, createSessionToken, verifySessionToken } =
  await import("../src/lib/session");
const { encodeCursor, decodeCursor, stockText } = await import(
  "../src/lib/catalog"
);
const {
  rupeesToCents,
  formatRupees,
  productSchema,
  reviewSchema,
  validateImageMeta,
  slugify,
  MAX_IMAGE_BYTES,
} = await import("../src/lib/validation");

test("isSafeRedirect accepts internal paths", () => {
  assert.equal(isSafeRedirect("/products/p-00001"), true);
  assert.equal(isSafeRedirect("/account/orders?x=1"), true);
});

test("isSafeRedirect rejects open-redirect attempts", () => {
  assert.equal(isSafeRedirect("//evil.example"), false);
  assert.equal(isSafeRedirect("https://evil.example"), false);
  assert.equal(isSafeRedirect("/\\evil.example"), false);
  assert.equal(isSafeRedirect(""), false);
  assert.equal(isSafeRedirect(null), false);
});

test("session token round-trips and rejects tampering", () => {
  const token = createSessionToken("u-1", "buyer");
  const payload = verifySessionToken(token);
  assert.equal(payload?.sub, "u-1");
  assert.equal(payload?.role, "buyer");
  assert.equal(verifySessionToken(token + "x"), null);
  assert.equal(verifySessionToken("not-a-token"), null);
  assert.equal(verifySessionToken(undefined), null);
});

test("money is integer minor units", () => {
  assert.equal(rupeesToCents(499.99), 49999);
  assert.equal(rupeesToCents(0), 0);
  assert.equal(formatRupees(49999), "Rs 499.99");
  assert.equal(formatRupees(100000), "Rs 1,000");
});

test("cursor codec round-trips and rejects garbage", () => {
  const cursor = encodeCursor({ id: "p-00042", price: 12500 });
  assert.deepEqual(decodeCursor(cursor), { id: "p-00042", price: 12500 });
  assert.equal(decodeCursor("!!!not-base64-json"), null);
  assert.equal(decodeCursor(""), null);
  assert.equal(decodeCursor(undefined), null);
});

test("stock text thresholds", () => {
  assert.equal(stockText(0), "Sold out");
  assert.equal(stockText(2), "Only 2 left");
  assert.equal(stockText(50), "In stock");
});

test("product schema accepts a valid listing", () => {
  const parsed = productSchema.safeParse({
    title: "Calculus textbook",
    description: "Second-hand, good condition, all chapters.",
    categoryId: "cat-mechanics",
    priceRupees: "1500",
    stock: "3",
    status: "published",
  });
  assert.equal(parsed.success, true);
});

test("product schema rejects negative price and fractional stock", () => {
  const base = {
    title: "Calculus textbook",
    description: "Second-hand, good condition, all chapters.",
    categoryId: "cat-mechanics",
    priceRupees: 1500,
    stock: 3,
    status: "published",
  };
  assert.equal(productSchema.safeParse({ ...base, priceRupees: -1 }).success, false);
  assert.equal(productSchema.safeParse({ ...base, stock: 1.5 }).success, false);
  assert.equal(productSchema.safeParse({ ...base, title: "x" }).success, false);
});

test("review schema enforces the 1-5 rating range", () => {
  assert.equal(
    reviewSchema.safeParse({ productId: "p-1", rating: 5, body: "Great" }).success,
    true
  );
  assert.equal(
    reviewSchema.safeParse({ productId: "p-1", rating: 6, body: "Great" }).success,
    false
  );
  assert.equal(
    reviewSchema.safeParse({ productId: "p-1", rating: 0, body: "Great" }).success,
    false
  );
});

test("upload validation enforces type and size", () => {
  assert.equal(validateImageMeta({ type: "image/png", size: 1024 }), null);
  assert.match(
    validateImageMeta({ type: "application/pdf", size: 1024 }) ?? "",
    /Only JPEG/
  );
  assert.match(
    validateImageMeta({ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 }) ?? "",
    /2 MB/
  );
  assert.match(validateImageMeta({ type: "image/jpeg", size: 0 }) ?? "", /empty/);
});

test("slugify makes storefront slugs", () => {
  assert.equal(slugify("Ali Books!"), "ali-books");
  assert.equal(slugify("  Campus  Mart  "), "campus-mart");
  assert.equal(slugify("!!!"), "");
});
