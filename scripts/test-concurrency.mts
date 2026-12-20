import "dotenv/config";

import { reserveProductForBuyer } from "../src/lib/reservations";

const productId = process.env.TEST_PRODUCT_ID;
const buyerId =
  process.env.TEST_BUYER_ID ?? "u-buyer-demo";

if (!productId) {
  throw new Error(
    "Set TEST_PRODUCT_ID to an approved published product with stock = 1"
  );
}

async function main(productId: string): Promise<void> {
  const results = await Promise.allSettled([
    reserveProductForBuyer(buyerId, productId),
    reserveProductForBuyer(buyerId, productId),
  ]);

  const successes = results.filter(
    (result) =>
      result.status === "fulfilled" &&
      result.value.success
  );

  if (successes.length !== 1) {
    throw new Error(
      "Concurrency test failed: expected exactly one successful reservation, got " +
        successes.length
    );
  }

  console.log("PASS: 2 parallel requests, exactly 1 reservation");
  process.exit(0);
}

main(productId).catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

