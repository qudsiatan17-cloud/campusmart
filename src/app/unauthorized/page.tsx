import Link from "next/link";
export const metadata = { title: "Not allowed" };
export default function Unauthorized() {
  return (<main className="m-auto px-4 py-16 text-center"><h1 className="text-title">You do not have access to that page</h1>
    <Link href="/" className="mt-4 inline-block text-link underline">Back to home</Link></main>);
}
