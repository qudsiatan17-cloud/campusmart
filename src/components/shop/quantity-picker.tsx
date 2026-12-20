"use client";

import { useState } from "react";

/**
 * Quantity picker (M2.3): a small Client Component because it holds local
 * state. It only sets the hidden form value; the server re-validates the
 * quantity and the stock check happens in the atomic UPDATE.
 */
export function QuantityPicker({ max }: { max: number }) {
  const [quantity, setQuantity] = useState(1);
  const limit = Math.min(Math.max(max, 1), 10);

  return (
    <span className="inline-flex items-center gap-2">
      <label htmlFor="quantity" className="text-callout">
        Quantity
      </label>
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        className="h-10 w-10 rounded-pill bg-canvas-alt"
      >
        −
      </button>
      <input
        id="quantity"
        name="quantity"
        type="number"
        min={1}
        max={limit}
        value={quantity}
        onChange={(e) =>
          setQuantity(
            Math.min(limit, Math.max(1, Number(e.target.value) || 1))
          )
        }
        className="h-10 w-16 rounded-field border border-edge px-2 text-center"
      />
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => setQuantity((q) => Math.min(limit, q + 1))}
        className="h-10 w-10 rounded-pill bg-canvas-alt"
      >
        +
      </button>
    </span>
  );
}
