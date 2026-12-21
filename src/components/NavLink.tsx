"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";

export default function NavLink({
  href, label, exact, icon,
}: { href: string; label: string; exact?: boolean; icon?: IconName }) {
  const path = usePathname();
  const active = exact ? path === href : path.startsWith(href);
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
        active ? "bg-black text-white shadow-md" : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {icon && <Icon name={icon} className={active ? "text-red-500" : "text-gray-400"} />}
      {label}
    </Link>
  );
}