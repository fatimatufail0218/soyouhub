import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionStatus, deleteSession } from "@/app/actions/ops";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "border rounded-lg px-3 py-2 text-sm";
const badge: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  LIVE: "bg-red-100 text-red-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-200 text-gray-600",
};
const STATUSES = ["SCHEDULED", "LIVE", "COMPLETED", "CANCELLED"];

export default async function SessionsPage({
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
        { title: { contains: q, mode: "insensitive" } },
        { shop: { name: { contains: q, mode: "insensitive" } } },
        { host: { name: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (status) where.AND.push({ status });

  const [sessions, total, shops, hosts] = await Promise.all([
    prisma.liveSession.findMany({
      where,
      include: { shop: true, host: true },
      orderBy: { scheduledAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.liveSession.count({ where }),
    prisma.shop.findMany({ orderBy: { name: "asc" } }),
    prisma.host.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Live Sessions</h1>

      <form action={createSession} className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <input name="title" placeholder="Session title" required className={inp} />
        <select name="shopId" required className={inp}>
          <option value="">Select shop</option>
          {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <select name="hostId" className={inp}>
          <option value="">No host yet</option>
          {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <input name="scheduledAt" type="datetime-local" required className={inp} />
        <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Schedule</button>
      </form>

      <Toolbar q={q} placeholder="Search title, shop or host" clearHref="/admin/sessions">
        <select name="status" defaultValue={status ?? ""} className={inp}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Toolbar>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Shop</th>
              <th className="p-4">Host</th>
              <th className="p-4">When</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sessions.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No sessions found</td></tr>
            )}
            {sessions.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{x.title}</td>
                <td className="p-4">{x.shop.name}</td>
                <td className="p-4">{x.host?.name ?? "-"}</td>
                <td className="p-4">{x.scheduledAt.toLocaleString("en-US")}</td>
                <td className="p-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[x.status]}`}>{x.status}</span>
                </td>
                <td className="space-x-3 p-4 text-xs font-bold">
                  <Link href={`/admin/sessions/${x.id}/edit`} className="text-blue-600">Edit</Link>
                  {x.status === "SCHEDULED" && (
                    <form action={setSessionStatus.bind(null, x.id, "LIVE")} className="inline">
                      <button className="text-red-600">Go Live</button>
                    </form>
                  )}
                  {x.status === "LIVE" && (
                    <form action={setSessionStatus.bind(null, x.id, "COMPLETED")} className="inline">
                      <button className="text-green-700">Complete</button>
                    </form>
                  )}
                  {(x.status === "SCHEDULED" || x.status === "LIVE") && (
                    <form action={setSessionStatus.bind(null, x.id, "CANCELLED")} className="inline">
                      <button className="text-gray-500">Cancel</button>
                    </form>
                  )}
                  <form action={deleteSession.bind(null, x.id)} className="inline">
                    <button className="text-gray-400">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} total={total} path="/admin/sessions" params={{ q, status }} />
    </div>
  );
}