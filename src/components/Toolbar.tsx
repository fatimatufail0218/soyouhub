import Link from "next/link";

export default function Toolbar({
  q,
  placeholder,
  clearHref,
  children,
}: {
  q?: string;
  placeholder: string;
  clearHref: string;
  children?: React.ReactNode;
}) {
  return (
    <form method="get" className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-72">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="16" height="16"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          className="w-full rounded-full border bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-red-600"
        />
      </div>
      {children}
      <button className="rounded-full bg-black px-5 py-2 text-sm font-semibold text-white">Search</button>
      <Link href={clearHref} className="px-2 text-sm font-semibold text-gray-500 hover:text-black">
        Clear
      </Link>
    </form>
  );
}