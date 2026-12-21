import Shell from "@/components/Shell";
import { auth } from "@/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  return (
    <Shell
      roleLabel={role === "SUPER_ADMIN" ? "Super Admin" : "Staff"}
      links={[
        { href: "/admin", label: "Overview", exact: true, icon: "overview" },
        { href: "/admin/clients", label: "Clients", icon: "clients" },
        { href: "/admin/shops", label: "Shops", icon: "shops" },
        { href: "/admin/hosts", label: "Hosts", icon: "hosts" },
        { href: "/admin/products", label: "Products", icon: "products" },
        { href: "/admin/sessions", label: "Live Sessions", icon: "sessions" },
        { href: "/admin/audit", label: "Audit Log", icon: "audit" },
        { href: "#", label: "Analytics", icon: "analytics", soon: true },
        { href: "#", label: "Revenue Share", icon: "revenue", soon: true },
      ]}
    >
      {children}
    </Shell>
  );
}