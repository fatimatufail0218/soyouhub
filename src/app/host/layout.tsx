import Shell from "@/components/Shell";

export default async function HostLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell
      roleLabel="Host"
      links={[
        { href: "/host", label: "My Sessions", exact: true, icon: "sessions" },
        { href: "/host/shops", label: "My Shops", icon: "shops" },
      ]}
    >
      {children}
    </Shell>
  );
}