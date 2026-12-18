import Shell from "@/components/Shell";
import { auth } from "@/auth";

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <Shell
      userName={session?.user?.name ?? ""}
      roleLabel="Client"
      links={[
        { href: "/client", label: "Overview", exact: true },
        { href: "#", label: "My Shops", soon: true },
        { href: "#", label: "Live Sessions", soon: true },
        { href: "#", label: "Analytics", soon: true },
        { href: "#", label: "Reports", soon: true },
        { href: "#", label: "Statements", soon: true },
      ]}
    >
      {children}
    </Shell>
  );
}