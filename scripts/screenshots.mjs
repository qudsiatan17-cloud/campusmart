import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
const out = "C:/Users/hf877/PacketTracerMCP/screenshots/campusmart";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
async function shot(name, url, login) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  if (login) {
    await page.goto("http://localhost:3000/login");
    await page.getByLabel("Email").fill(login);
    await page.getByLabel("Password").fill(process.env.SEED_DEMO_PASSWORD ?? "");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForTimeout(1500);
  }
  await page.goto("http://localhost:3000" + url, { waitUntil: "networkidle" }).catch(()=>{});
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(name, page.url());
  await ctx.close();
}
await shot("01-home", "/");
await shot("02-catalogue", "/products?q=calculus");
await shot("03-product", "/products/p-00307");
await shot("04-login", "/login");
await shot("05-account-orders", "/account/orders", "buyer@campusmart.test");
await shot("06-vendor-dashboard", "/vendor/dashboard", "vendor@campusmart.test");
await shot("07-vendor-products", "/vendor/products", "vendor@campusmart.test");
await shot("08-admin", "/admin", "admin@campusmart.test");
await browser.close();
