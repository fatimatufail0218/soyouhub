import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createHost, deleteHost } from "@/app/actions/ops";
import PasswordInput from "@/components/PasswordInput";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "border rounded-lg px-3 py-2 text-sm";

export default async function HostsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const page = parsePage(sp.page);

  const where: any = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [hosts, total] = await Promise.all([
    prisma.host.findMany({
      where,
      include: { shops: { include: { shop: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.host.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Hosts</h1>

      <form action={createHost} className="flex flex-wrap items-start gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <input name="name" placeholder="Name" required className={inp} />
        <input name="email" type="email" placeholder="Email" required className={inp} />
        <div className="w-56">
          <PasswordInput name="password" placeholder="Login password" required minLength={6} className="text-sm" />
        </div>
        <input name="phone" placeholder="Phone" className={inp} />
        <input name="rate" type="number" step="0.01" placeholder="Rate per hour ($)" className={inp} />
        <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Host</button>
      </form>

      <Toolbar q={q} placeholder="Search name or email" clearHref="/admin/hosts" />

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Rate</th>
              <th className="p-4">Shops</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {hosts.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No hosts found</td></tr>
            )}
            {hosts.map((h) => (
              <tr key={h.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{h.name}</td>
                <td className="p-4">{h.email}</td>
                <td className="p-4">{h.phone ?? "-"}</td>
                <td className="p-4">${h.rate}</td>
                <td className="p-4">{h.shops.map((x) => x.shop.name).join(", ") || "-"}</td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Link href={`/admin/hosts/${h.id}/edit`} className="text-xs font-bold text-blue-600">
                      Edit
                    </Link>
                    <form action={deleteHost.bind(null, h.id)}>
                      <button className="text-xs font-bold text-red-600">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} total={total} path="/admin/hosts" params={{ q }} />
    </div>
  );
}