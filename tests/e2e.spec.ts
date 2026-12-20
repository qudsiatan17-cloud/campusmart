import { expect, test } from "@playwright/test";

/**
 * One full buyer flow: register, browse, reserve, view the order, and
 * confirm another buyer cannot open that order (404, brief scenario 4).
 * Requires the seeded database and a running server.
 */
test("register, browse, reserve, view order; other buyer gets 404", async ({
  page,
  browser,
}) => {
  const stamp = Date.now();
  const email = "e2e-" + stamp + "@campusmart.test";

  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Buyer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("Test-Only-Pass-123!");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account/);

  await page.goto("/products?q=calculus");
  const firstProduct = page.locator("main ul li a").first();
  await expect(firstProduct).toBeVisible();
  await firstProduct.click();
  await expect(page.getByRole("button", { name: "Reserve now" })).toBeVisible();

  await page.getByRole("button", { name: "Reserve now" }).click();
  await expect(page).toHaveURL(/\/account\/orders\//);
  const orderUrl = page.url();

  // A second, freshly registered buyer guessing the URL receives a 404.
  const otherContext = await browser.newContext();
  const other = await otherContext.newPage();
  await other.goto("/register");
  await other.getByLabel("Full name").fill("Other Buyer");
  await other.getByLabel("Email").fill("e2e-other-" + stamp + "@campusmart.test");
  await other.getByLabel("Password").fill("Test-Only-Pass-123!");
  await other.getByRole("button", { name: "Create account" }).click();
  await expect(other).toHaveURL(/\/account/);
  const response = await other.goto(orderUrl);
  expect(response?.status()).toBe(404);
  await otherContext.close();
});

test("visitor pressing Reserve returns to the product after login", async ({
  page,
}) => {
  await page.goto("/products?q=calculus");
  await page.locator("main ul li a").first().click();
  await expect(page).toHaveURL(/\/products\/p-/);
  const productUrl = page.url();
  await page.getByRole("button", { name: "Reserve now" }).click();
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("Email").fill("buyer@campusmart.test");
  await page.getByLabel("Password").fill("Test-Only-Pass-123!");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(productUrl);
});
