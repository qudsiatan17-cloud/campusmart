import Link from "next/link";

import { logoutAction } from "@/app/(auth)/actions";
import { NavLink } from "@/components/nav-link";

/**
 * Dashboard shell with a persistent sidebar (M1.4): the layout stays mounted
 * across navigation inside an area, unlike the shop template.
 */
export function Shell({
  title,
  links,
  children,
}: {
  title: string;
  links: string[][];
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row">
      <aside className="md:w-52">
        <Link href="/" className="text-subtitle">
          CampusMart
        </Link>
        <nav
          aria-label={title}
          className="mt-4 flex gap-2 overflow-x-auto md:flex-col"
        >
          {links.map(([href, label]) => (
            <NavLink key={href} href={href} exact>
              {label}
            </NavLink>
          ))}
        </nav>
        <form action={logoutAction} className="mt-6">
          <button className="rounded-pill bg-canvas-alt px-4 py-1.5 text-callout">
            Log out
          </button>
        </form>
      </aside>
      <main id="main" className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
