import Link from "next/link";
import { notFound } from "next/navigation";
const articles: Record<string, { title: string; intro: string; steps: string[] }> = {
  "orders/reserving": { title: "Reserving an item", intro: "Reserving holds an item for you while you arrange pickup with the vendor.", steps: ["Log in or create a free account.", "Open the listing and check the live stock badge.", "Choose a quantity and press Reserve now. Stock is reduced instantly, so the last unit can only be reserved once.", "The vendor confirms your order; arrange a campus pickup point and pay the vendor directly."] },
  "orders/refunds": { title: "Refunds and disputes", intro: "Because payment happens directly between buyer and vendor, most issues are resolved fastest by messaging the vendor first.", steps: ["Check the item at pickup before paying.", "If the item differs from its listing, raise it with the vendor straight away.", "Unresolved disputes go to the platform admin, who can suspend vendors and remove listings.", "Cancelled reservations return stock to the listing automatically."] },
  "selling/getting-started": { title: "Start selling", intro: "Student societies, small shops and individual sellers can open a CampusMart shop in minutes.", steps: ["Register and choose the vendor account type.", "An admin approves your shop before listings appear publicly.", "Add listings with clear photos, honest condition notes and whole-rupee prices.", "Press Publish now after an edit and the public catalogue updates immediately."] },
  "selling/pricing": { title: "Pricing your listings", intro: "Fair, clear pricing sells fastest on a student marketplace.", steps: ["Check similar listings before setting your price.", "State the condition honestly — like new, lightly used or well used.", "Offer bundle discounts for textbook sets and society merch.", "Keep stock counts accurate; live stock builds buyer trust."] },
  "account/wishlist": { title: "Wishlist and orders", intro: "Your account keeps saved listings and every reservation in one place.", steps: ["Tap the heart on any listing to save it to your wishlist.", "Track reserved, confirmed and completed orders from your account page.", "Only you can open your order pages — order links are private to your account.", "After a completed order you can review the product to help other students."] },
  "safety/meeting": { title: "Meeting safely on campus", intro: "CampusMart is built around campus pickup, which keeps exchanges simple and safe.", steps: ["Meet in a public campus location during the day.", "Inspect the item before paying.", "Pay the vendor directly; never share your account password.", "Report listings or vendors that break marketplace rules to the admin."] },
};
export const dynamicParams = false;
export function generateStaticParams() { return [{ slug: [] }, ...Object.keys(articles).map((k) => ({ slug: k.split("/") }))]; }
export default async function Help({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  if (!slug) return (<>
    <h1 className="text-headline">Help centre</h1>
    <p className="mt-3 text-ink-muted">Reserving, selling, refunds and staying safe on CampusMart.</p>
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
      {Object.entries(articles).map(([k, a]) => <li key={k}><Link href={"/help/" + k} className="block h-full rounded-tile bg-canvas-alt p-5 transition-colors hover:bg-hairline-soft"><span className="font-semibold">{a.title}</span><span className="mt-1 block text-callout text-ink-muted">{a.intro}</span></Link></li>)}
    </ul></>);
  const article = articles[slug.join("/")];
  if (!article) notFound();
  return (<>
    <p className="text-callout"><Link href="/help" className="text-link underline">Help centre</Link></p>
    <h1 className="mt-2 text-headline">{article.title}</h1>
    <p className="mt-4 text-lead text-ink-muted">{article.intro}</p>
    <ol className="mt-6 list-decimal space-y-3 pl-6">{article.steps.map((s) => <li key={s}>{s}</li>)}</ol>
  </>);
}
