import { requireRole } from "@/lib/auth";
import { Shell } from "../_components/shell";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("vendor");
  return (
    <Shell
      title="Vendor"
      links={[
        ["/vendor/dashboard", "Dashboard"],
        ["/vendor/products", "Products"],
        ["/vendor/products/new", "New product"],
        ["/vendor/orders", "Orders"],
        ["/vendor/profile", "Store profile"],
      ]}
    >
      {children}
    </Shell>
  );
}
