import { requireRole } from "@/lib/auth";
import { Shell } from "../_components/shell";
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return <Shell title="Admin" links={[["/admin","Overview"],["/admin/vendors","Vendors"],["/admin/reports","Reports"]]}>{children}</Shell>;
}
