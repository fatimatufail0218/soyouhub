"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, label, exact }: { href: string; label: string; exact?: boolean }) {
  const path = usePathname();
  const active = exact ? path === href : path.startsWith(href);
  return (
    <Link
      href={href}
      className={`block rounded-lg px-4 py-2 text-sm font-semibold transition ${
        active ? "bg-red-600 text-white" : "text-gray-300 hover:bg-white/10"
      }`}
    >
      {label}
    </Link>
  );
}