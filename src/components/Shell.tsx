import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { logoutAction } from "@/app/actions/session";
import NavLink from "./NavLink";
import Icon from "./Icon";
import MobileNav, { type LinkItem } from "./MobileNav";
import UserMenu from "./UserMenu";

export default async function Shell({
  links, roleLabel, children,
}: { links: LinkItem[]; userName?: string; roleLabel: string; children: React.ReactNode }) {
  const session = await auth();
  const id = (session?.user as any)?.id as string | undefined;
  const role = (session?.user as any)?.role as string | undefined;

  const user = id
    ? await prisma.user.findUnique({ where: { id }, select: { name: true, email: true, image: true } })
    : null;

  const name = user?.name ?? "User";
  const email = user?.email ?? "";
  const image = user?.image ?? null;
  const base = role === "CLIENT" ? "/client" : role === "HOST" ? "/host" : "/admin";
  const menuProps = { name, email, image, roleLabel, settingsHref: `${base}/settings`, logout: logoutAction };
  const navLinks = links.filter((l) => !l.href.endsWith("/settings"));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-white p-4 md:flex">
        <div className="px-2 py-3 text-2xl font-black tracking-tight">
          SO<span className="text-red-600">YOU</span>HUB
        </div>
        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
          {navLinks.map((l) =>
            l.soon ? (
              <div key={l.label} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400">
                {l.icon && <Icon name={l.icon} />}
                <span className="flex-1">{l.label}</span>
                <span className="text-[10px] uppercase">Soon</span>
              </div>
            ) : (
              <NavLink key={l.href} href={l.href} label={l.label} exact={l.exact} icon={l.icon} />
            )
          )}
        </nav>
        <div className="border-t pt-3">
          <UserMenu {...menuProps} variant="sidebar" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <MobileNav links={navLinks} />
            <p className="text-sm text-gray-500">
              Hello, <span className="font-bold text-black">{name.split(" ")[0]}</span>
            </p>
          </div>
          <UserMenu {...menuProps} variant="top" />
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}