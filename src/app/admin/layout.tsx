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
        { href: "#", label: "Shops", soon: true },
        { href: "#", label: "Hosts", soon: true },
        { href: "#", label: "Live Sessions", soon: true },
        { href: "#", label: "Analytics", soon: true },
        { href: "#", label: "Revenue Share", soon: true },
      ]}
    >
      {children}
    </Shell>
  );
}