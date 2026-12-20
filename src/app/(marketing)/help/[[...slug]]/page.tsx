import Link from "next/link";
import { notFound } from "next/navigation";
const articles: Record<string, [string, string]> = {
  "orders/reserving": ["Reserving an item", "Log in, open a listing and press Reserve. The vendor then confirms your order."],
  "orders/refunds": ["Refunds", "Contact the vendor about the order. The platform admin handles disputes."],
  "selling/getting-started": ["Start selling", "Register as a vendor. An admin approves the shop before listings appear."],
};
export const dynamicParams = false;
export function generateStaticParams() { return [{ slug: [] }, ...Object.keys(articles).map((k) => ({ slug: k.split("/") }))]; }
export default async function Help({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  if (!slug) return (<><h1 className="text-headline">Help centre</h1><ul className="mt-5 space-y-3">
    {Object.entries(articles).map(([k, [t]]) => <li key={k}><Link href={"/help/" + k} className="text-link underline">{t}</Link></li>)}</ul></>);
  const article = articles[slug.join("/")];
  if (!article) notFound();
  return (<><h1 className="text-headline">{article[0]}</h1><p className="mt-4">{article[1]}</p></>);
}
