import Shell from "@/components/Shell";
import { auth } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  return (
    <Shell
      userName={session?.user?.name ?? ""}
      roleLabel={role === "SUPER_ADMIN" ? "Super Admin" : "Staff"}
      links={[
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/shops", label: "Shops" },
  { href: "/admin/hosts", label: "Hosts" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/sessions", label: "Live Sessions" },
  { href: "/admin/audit", label: "Audit Log" },
  { href: "#", label: "Analytics", soon: true },
  { href: "#", label: "Revenue Share", soon: true },
  { href: "/admin/settings", label: "Settings" },
]}
    >
      {children}
    </Shell>
  );
}