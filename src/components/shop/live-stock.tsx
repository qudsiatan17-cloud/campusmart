"use client";

import { useEffect, useState } from "react";

type Props = {
  productId: string;
  initialStock: number;
};

export function LiveStock({ productId, initialStock }: Props) {
  const [stock, setStock] = useState(initialStock);

  useEffect(() => {
    let active = true;

    async function refreshStock() {
      try {
        const response = await fetch(
          "/api/products/" + encodeURIComponent(productId) + "/stock",
          { cache: "no-store" }
        );

        if (!response.ok) return;

        const data: unknown = await response.json();

        if (
          active &&
          typeof data === "object" &&
          data !== null &&
          "stock" in data &&
          typeof data.stock === "number"
        ) {
          setStock(data.stock);
        }
      } catch {
        // Keep the last known stock when the network is unavailable.
      }
    }

    void refreshStock();

    const timer = window.setInterval(() => {
      void refreshStock();
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [productId]);

  const message =
    stock === 0
      ? "Sold out"
      : stock <= 3
        ? "Only " + stock + " left"
        : "In stock";

  return (
    <span aria-live="polite" className="text-ink-muted">
      {message}
    </span>
  );
}

