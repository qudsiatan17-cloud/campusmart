"use client";
import "./globals.css";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (<html lang="en"><body className="p-10 text-center"><h1>CampusMart could not load</h1>
    <button onClick={reset} className="mt-4 rounded-pill bg-accent px-6 py-2 text-white">Try again</button></body></html>);
}
