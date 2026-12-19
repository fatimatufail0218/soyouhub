"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import NavLink from "./NavLink";

export type LinkItem = { href: string; label: string; exact?: boolean; soon?: boolean };

export default function MobileNav({ links }: { links: LinkItem[] }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="rounded-lg p-2 hover:bg-gray-100"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex w-64 flex-col overflow-y-auto bg-black p-4">
            <div className="flex items-center justify-between px-2 py-4">
              <span className="text-2xl font-black tracking-tight text-white">
                SO<span className="text-red-600">YOU</span>HUB
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="text-2xl leading-none text-gray-300"
              >
                ×
              </button>
            </div>
            <nav className="mt-4 space-y-1">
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
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}