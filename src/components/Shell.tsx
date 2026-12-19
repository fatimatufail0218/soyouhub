import { signOut } from "@/auth";
import NavLink from "./NavLink";
import MobileNav, { type LinkItem } from "./MobileNav";

export default function Shell({
  links, userName, roleLabel, children,
}: { links: LinkItem[]; userName: string; roleLabel: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="hidden md:flex w-64 flex-col bg-black p-4">
        <div className="px-2 py-4 text-2xl font-black tracking-tight text-white">
          SO<span className="text-red-600">YOU</span>HUB
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {links.map((l) =>
            l.soon ? (
              <div key={l.label} className="flex items-center justify-between px-4 py-2 text-sm text-gray-600">
                {l.label} <span className="text-[10px] uppercase">Soon</span>
              </div>
            ) : (
              <NavLink key={l.href} href={l.href} label={l.label} exact={l.exact} />
            )
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-2">
            <MobileNav links={links} />
            <div>
              <p className="text-sm font-bold">{userName}</p>
              <p className="text-xs uppercase text-gray-500">{roleLabel}</p>
            </div>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-red-600">
              Logout
            </button>
          </form>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}