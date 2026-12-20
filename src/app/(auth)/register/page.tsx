import { Suspense } from "react";
import { AuthForm } from "./_components/form";

export const metadata = { title: "Register" };

export default function Page() {
  return <Suspense fallback={<p>Loading...</p>}><AuthForm /></Suspense>;
}
