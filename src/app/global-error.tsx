"use client";
import "./globals.css";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (<html lang="en"><body className="p-10 text-center"><h1>CampusMart could not load</h1>
    <button onClick={reset} className="mt-4 inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Try again</button></body></html>);
}
