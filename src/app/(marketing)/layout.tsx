import Link from "next/link";
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (<main id="main" className="mx-auto w-full max-w-2xl px-4 py-8"><nav className="mb-8 flex gap-4"><Link href="/">CampusMart</Link><Link href="/help">Help centre</Link></nav>{children}</main>);
}
