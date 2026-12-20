import { Shell } from "../_components/shell";
import { requireRole } from "@/lib/auth";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("buyer");

  return (
    <Shell
      title="Account"
      links={[
        ["/account", "Overview"],
        ["/account/orders", "Orders"],
        ["/account/wishlist", "Wishlist"],
      ]}
    >
      {children}
    </Shell>
  );
}

