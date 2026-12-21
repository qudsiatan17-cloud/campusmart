"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const active = path === href || (!exact && path.startsWith(href + "/"));
  return (<Link href={href} aria-current={active ? "page" : undefined}
    className="whitespace-nowrap rounded-pill bg-canvas-alt px-4 py-2.5 text-callout transition-colors hover:bg-hairline-soft aria-[current=page]:bg-accent aria-[current=page]:text-white">{children}</Link>);
}
