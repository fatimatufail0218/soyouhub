import Shell from "@/components/Shell";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      roleLabel="Client"
      links={[
        { href: "/client", label: "Overview", exact: true, icon: "overview" },
        { href: "/client/shops", label: "My Shops", icon: "shops" },
        { href: "/client/products", label: "Products", icon: "products" },
        { href: "/client/sessions", label: "Live Sessions", icon: "sessions" },
        { href: "#", label: "Analytics", icon: "analytics", soon: true },
        { href: "#", label: "Reports", icon: "reports", soon: true },
        { href: "#", label: "Statements", icon: "revenue", soon: true },
      ]}
    >
      {children}
    </Shell>
  );
}