import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { setClientStatus } from "@/app/actions/clients";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const badge: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  SUSPENDED: "bg-red-100 text-red-700",
};
const STATUSES = ["ACTIVE", "PENDING", "SUSPENDED"];

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const status = STATUSES.includes(sp.status ?? "") ? sp.status : undefined;
  const page = parsePage(sp.page);

  const where: any = { AND: [] };
  if (q) {
    where.AND.push({
      OR: [
        { companyName: { contains: q, mode: "insensitive" } },
        { user: { name: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (status) where.AND.push({ user: { status } });

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.client.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Clients</h1>

      <Toolbar q={q} placeholder="Search company, name or email" clearHref="/admin/clients">
        <select name="status" defaultValue={status ?? ""} className="rounded-lg border px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Toolbar>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Company</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Email</th>
              <th className="p-4">Share</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No clients found</td></tr>
            )}
            {clients.map((c) => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{c.companyName}</td>
                <td className="p-4">{c.user.name}</td>
                <td className="p-4">{c.user.email}</td>
                <td className="p-4">{c.revenueShare}%</td>
                <td className="p-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[c.user.status]}`}>
                    {c.user.status}
                  </span>
                </td>
                <td className="p-4">
                  <Link href={`/admin/clients/${c.id}/edit`} className="mr-3 text-xs font-bold text-blue-600">
                    Edit
                  </Link>
                  {c.user.status !== "ACTIVE" && (
                    <form action={setClientStatus.bind(null, c.userId, "ACTIVE")} className="inline">
                      <button className="mr-2 rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white">
                        Approve
                      </button>
                    </form>
                  )}
                  {c.user.status !== "SUSPENDED" && (
                    <form action={setClientStatus.bind(null, c.userId, "SUSPENDED")} className="inline">
                      <button className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                        Suspend
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} total={total} path="/admin/clients" params={{ q, status }} />
    </div>
  );
}