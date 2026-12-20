"use client";
export default function RouteError({ reset }: { error: Error; reset: () => void }) {
  return (<div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-title">Something went wrong</h1>
    <button onClick={reset} className="mt-5 rounded-pill bg-accent px-6 py-2 text-white">Try again</button></div>);
}
