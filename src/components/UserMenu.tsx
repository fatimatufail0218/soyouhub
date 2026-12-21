"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Avatar from "./Avatar";

type Props = {
  name: string;
  email: string;
  image?: string | null;
  roleLabel: string;
  settingsHref: string;
  logout: () => Promise<void>;
  variant: "sidebar" | "top";
};

export default function UserMenu({ name, email, image, roleLabel, settingsHref, logout, variant }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const pos = variant === "sidebar" ? "bottom-full left-0 mb-2 w-full min-w-56" : "right-0 top-full mt-2 w-60";

  return (
    <div ref={ref} className="relative">
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-100"
        >
          <Avatar name={name} image={image} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{name}</p>
            <p className="truncate text-xs text-gray-500">{roleLabel}</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-gray-500">
            <circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" />
          </svg>
        </button>
      ) : (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Account menu"
          className="rounded-full ring-2 ring-transparent transition hover:ring-red-200">
          <Avatar name={name} image={image} size={38} />
        </button>
      )}

      {open && (
        <div className={`absolute z-50 rounded-2xl border bg-white p-2 shadow-xl ${pos}`}>
          <div className="flex items-center gap-3 border-b px-3 pb-3 pt-2">
            <Avatar name={name} image={image} size={40} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{name}</p>
              <p className="truncate text-xs text-gray-500">{email}</p>
            </div>
          </div>
          <Link
            href={settingsHref}
            onClick={() => setOpen(false)}
            className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-gray-100"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
            </svg>
            Account settings
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}