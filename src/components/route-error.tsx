"use client";
import Link from "next/link";
export default function RouteError({ reset }: { error: Error; reset: () => void }) {
  return (<div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-title">Something went wrong</h1>
    <p className="mt-2 text-ink-muted">The page could not be loaded. Try again, or head back to the catalogue.</p>
    <div className="mt-5 flex justify-center gap-3">
      <button onClick={reset} className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Try again</button>
      <Link href="/products" className="inline-flex h-11 items-center rounded-pill bg-canvas-alt px-6 font-medium transition-colors hover:bg-hairline-soft">Browse listings</Link>
    </div></div>);
}
