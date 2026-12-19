import Link from "next/link";
import { PAGE_SIZE } from "@/lib/paginate";

export default function Pagination({
  page,
  total,
  path,
  params,
}: {
  page: number;
  total: number;
  path: string;
  params: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    sp.set("page", String(p));
    return `${path}?${sp.toString()}`;
  };
  const btn = "rounded-full border px-4 py-1.5 text-sm font-semibold";

  return (
    <div className="flex items-center justify-between text-sm text-gray-500">
      <span>{total} record{total === 1 ? "" : "s"}</span>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          {page > 1 ? (
            <Link href={href(page - 1)} className={`${btn} bg-white text-black`}>Previous</Link>
          ) : (
            <span className={`${btn} opacity-40`}>Previous</span>
          )}
          <span>Page {page} of {pages}</span>
          {page < pages ? (
            <Link href={href(page + 1)} className={`${btn} bg-white text-black`}>Next</Link>
          ) : (
            <span className={`${btn} opacity-40`}>Next</span>
          )}
        </div>
      )}
    </div>
  );
}