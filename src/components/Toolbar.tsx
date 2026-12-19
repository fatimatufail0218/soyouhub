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
    <form method="get" className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
      <input
        name="q"
        defaultValue={q}
        placeholder={placeholder}
        className="w-full rounded-lg border px-3 py-2 text-sm sm:w-64"
      />
      {children}
      <button className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white">Search</button>
      <Link href={clearHref} className="text-sm font-semibold text-gray-500 hover:text-black">
        Clear
      </Link>
    </form>
  );
}