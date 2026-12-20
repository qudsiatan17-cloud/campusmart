import Link from "next/link";
export default function Missing({ what = "page" }: { what?: string }) {
  return (<div className="mx-auto max-w-md px-4 py-16 text-center">
    <h1 className="text-title">We could not find that {what}</h1>
    <Link href="/" className="mt-5 inline-block text-link underline">Back to home</Link></div>);
}
