import Link from "next/link";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="m-auto w-full max-w-sm px-4 py-12">
      <Link href="/" className="mb-8 block text-center text-title">CampusMart</Link>
      {children}
      <p className="mt-8 text-center text-callout text-ink-muted"><Link href="/products" className="text-link underline">Browse listings without an account</Link></p>
    </main>);
}
