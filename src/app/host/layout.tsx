import Shell from "@/components/Shell";
import { auth } from "@/auth";

export default async function HostLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <Shell
      userName={session?.user?.name ?? ""}
      roleLabel="Host"
      links={[
        { href: "/host", label: "My Sessions", exact: true },
        { href: "/host/shops", label: "My Shops" },
        { href: "/host/settings", label: "Settings" },
      ]}
    >
      {children}
    </Shell>
  );
}