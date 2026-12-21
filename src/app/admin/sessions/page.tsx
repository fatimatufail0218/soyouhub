import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionStatus, deleteSession } from "@/app/actions/ops";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import AddPanel from "@/components/AddPanel";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, Badge, btnEdit, btnDelete } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "rounded-lg border px-3 py-2 text-sm";
const pill = "rounded-full border bg-white px-4 py-2 text-sm";
const STATUSES = ["SCHEDULED", "LIVE", "COMPLETED", "CANCELLED"];
const tone: Record<string, "blue" | "red" | "green" | "gray"> = {
  SCHEDULED: "blue", LIVE: "red", COMPLETED: "green", CANCELLED: "gray",
};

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
    <div className="space-y-5">
      <PageHeader title="Live Sessions" subtitle="Schedule lives and control their status." icon="sessions" />

      <AddPanel label="Schedule a live session">
        <form action={createSession} className="flex flex-wrap gap-3">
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
      </AddPanel>

      <Toolbar q={q} placeholder="Search title, shop or host" clearHref="/admin/sessions">
        <select name="status" defaultValue={status ?? ""} className={pill}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Toolbar>

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Session</th>
            <th className={th}>Host</th>
            <th className={th}>When</th>
            <th className={th}>Status</th>
            <th className={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sessions.length === 0 && <EmptyRow cols={5} text="No sessions found" />}
          {sessions.map((x) => (
            <tr key={x.id} className={row}>
              <td className={td}>
                <p className="font-bold">{x.title}</p>
                <p className="text-xs text-gray-500">{x.shop.name}</p>
              </td>
              <td className={td}>{x.host?.name ?? <span className="text-gray-400">Not assigned</span>}</td>
              <td className={td}>
                {x.scheduledAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
              </td>
              <td className={td}><Badge tone={tone[x.status]}>{x.status}</Badge></td>
              <td className={td}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/sessions/${x.id}/edit`} className={btnEdit}>Edit</Link>
                  {x.status === "SCHEDULED" && (
                    <form action={setSessionStatus.bind(null, x.id, "LIVE")}>
                      <button className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700">
                        Go Live
                      </button>
                    </form>
                  )}
                  {x.status === "LIVE" && (
                    <form action={setSessionStatus.bind(null, x.id, "COMPLETED")}>
                      <button className="rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white hover:bg-green-700">
                        Complete
                      </button>
                    </form>
                  )}
                  {(x.status === "SCHEDULED" || x.status === "LIVE") && (
                    <form action={setSessionStatus.bind(null, x.id, "CANCELLED")}>
                      <button className="rounded-full px-3 py-1 text-xs font-bold text-gray-500 hover:bg-gray-100">
                        Cancel
                      </button>
                    </form>
                  )}
                  <form action={deleteSession.bind(null, x.id)}>
                    <button className={btnDelete}>Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/sessions" params={{ q, status }} />
    </div>
  );
}