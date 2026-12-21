import Link from "next/link";
export default function Missing({ what = "page" }: { what?: string }) {
  return (<div className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-title">We could not find that {what}</h1>
    <p className="mt-2 text-ink-muted">It may have sold out or moved. The catalogue has plenty more.</p>
    <div className="mt-5 flex justify-center gap-3">
      <Link href="/products" className="inline-flex h-11 items-center rounded-pill bg-accent px-6 font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press">Browse listings</Link>
      <Link href="/" className="inline-flex h-11 items-center rounded-pill bg-canvas-alt px-6 font-medium transition-colors hover:bg-hairline-soft">Back to home</Link>
    </div></div>);
}
