"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Suggestion = { id: string; title: string; vendor: string };

/**
 * Search box (M1.6): debounced, updates the URL query string with
 * router.replace on /products (no history spam), and shows CSR suggestions
 * from GET /api/products (section 6) while typing.
 */
export function SearchBox() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);

  function go(q: string) {
    const next = new URLSearchParams(
      path === "/products" ? params.toString() : ""
    );
    if (q) next.set("q", q);
    else next.delete("q");
    next.delete("cursor");
    const url = "/products?" + next.toString();
    if (path === "/products") router.replace(url, { scroll: false });
    else if (q) router.push(url);
  }

  async function suggest(q: string) {
    if (q.trim().length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    try {
      const res = await fetch(
        "/api/products?limit=6&q=" + encodeURIComponent(q.trim())
      );
      if (!res.ok) return;
      const data: unknown = await res.json();
      if (
        typeof data === "object" &&
        data !== null &&
        "items" in data &&
        Array.isArray(data.items)
      ) {
        setSuggestions(data.items as Suggestion[]);
        setOpen(true);
      }
    } catch {
      // Suggestions are an enhancement; the search itself still works.
    }
  }

  return (
    <div className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          go(String(new FormData(e.currentTarget).get("q") ?? ""));
        }}
      >
        <input
          name="q"
          type="search"
          aria-label="Search listings"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          placeholder="Search books, merch and services"
          autoComplete="off"
          defaultValue={params.get("q") ?? ""}
          className="h-11 w-full rounded-pill bg-canvas-alt px-5"
          onChange={(e) => {
            const q = e.target.value;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
              go(q);
              void suggest(q);
            }, 300);
          }}
          onFocus={() => suggestions.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
        />
      </form>
      {open && suggestions.length > 0 && (
        <ul
          id="search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-tile border border-hairline-soft bg-white shadow-lg"
        >
          {suggestions.map((s) => (
            <li key={s.id} role="option" aria-selected="false">
              <Link
                href={"/products/" + s.id}
                className="block px-4 py-2 text-callout hover:bg-canvas-alt"
              >
                {s.title}
                <span className="text-caption text-ink-muted"> · {s.vendor}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
