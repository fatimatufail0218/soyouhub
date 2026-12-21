import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { setClientStatus } from "@/app/actions/clients";
import StatCard from "@/components/StatCard";
import Icon from "@/components/Icon";

const bars = [38, 52, 41, 67, 58, 80, 72]; // sample data
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const badge: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  LIVE: "bg-red-100 text-red-700",
};

export default async function AdminPage() {
  const session = await auth();
  const first = (session?.user?.name ?? "").split(" ")[0] || "there";

  const [clients, activeClients, pendingCount, shops, hosts, liveNow, upcoming, pending, logs] = await Promise.all([
    prisma.client.count(),
    prisma.user.count({ where: { role: "CLIENT", status: "ACTIVE" } }),
    prisma.user.count({ where: { role: "CLIENT", status: "PENDING" } }),
    prisma.shop.count(),
    prisma.host.count(),
    prisma.liveSession.count({ where: { status: "LIVE" } }),
    prisma.liveSession.findMany({
      where: { status: { in: ["SCHEDULED", "LIVE"] } },
      include: { shop: true, host: true },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    prisma.client.findMany({
      where: { user: { status: "PENDING" } },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const users = await prisma.user.findMany({
    where: { id: { in: logs.map((l) => l.userId) } },
    select: { id: true, name: true },
  });
  const who = (id: string) => users.find((u) => u.id === id)?.name ?? "Someone";
  const max = Math.max(...bars);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-black p-6 text-white md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-red-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-red-800/30 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            {liveNow > 0 && (
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> {liveNow} LIVE NOW
              </span>
            )}
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">Welcome back, {first}</h1>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Here is what is happening across your clients, shops and live sessions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/sessions" className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold hover:bg-red-700">
              <Icon name="plus" size={16} /> Schedule live
            </Link>
            <Link href="/admin/shops" className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold backdrop-blur hover:bg-white/25">
              Add shop
            </Link>
            <Link href="/admin/hosts" className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold backdrop-blur hover:bg-white/25">
              Add host
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Clients" value={clients} hint={`${activeClients} active`} icon="clients" tone="red" />
        <StatCard label="Pending approvals" value={pendingCount} hint="Waiting for you" icon="clock" tone="amber" />
        <StatCard label="Shops" value={shops} hint="TikTok + YouTube" icon="shops" tone="blue" />
        <StatCard label="Hosts" value={hosts} hint="On your team" icon="hosts" tone="green" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming sessions */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-black uppercase">Upcoming live sessions</h2>
            <Link href="/admin/sessions" className="text-xs font-bold text-red-600 hover:underline">View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No sessions scheduled yet.</p>
          ) : (
            <ul className="divide-y">
              {upcoming.map((x) => (
                <li key={x.id} className="flex items-center gap-4 py-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Icon name="sessions" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{x.title}</p>
                    <p className="truncate text-xs text-gray-500">
                      {x.shop.name} · {x.host?.name ?? "No host yet"}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badge[x.status]}`}>{x.status}</span>
                    <p className="mt-1 text-xs text-gray-400">{x.scheduledAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Pending approvals */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-black uppercase">Needs approval</h2>
            <Link href="/admin/clients?status=PENDING" className="text-xs font-bold text-red-600 hover:underline">View all</Link>
          </div>
          {pending.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">All caught up.</p>
          ) : (
            <ul className="space-y-3">
              {pending.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{c.companyName}</p>
                    <p className="truncate text-xs text-gray-500">{c.user.email}</p>
                  </div>
                  <form action={setClientStatus.bind(null, c.userId, "ACTIVE")}>
                    <button className="rounded-full bg-green-600 px-3 py-1.5 text-xs font-bold text-white">Approve</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Sales chart (sample) */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-black uppercase">Sales this week</h2>
              <p className="text-xs text-gray-400">Sample data. Real sales appear once TikTok Shop and YouTube are connected.</p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500">Sample</span>
          </div>
          <div className="flex h-44 items-end gap-3">
            {bars.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-red-700 to-red-400 opacity-80"
                  style={{ height: `${(v / max) * 100}%` }}
                />
                <span className="text-[11px] text-gray-400">{days[i]}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent activity */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-black uppercase">Recent activity</h2>
            <Link href="/admin/audit" className="text-xs font-bold text-red-600 hover:underline">View all</Link>
          </div>
          {logs.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {logs.map((l) => (
                <li key={l.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" />
                  <div className="min-w-0">
                    <p className="truncate text-sm">
                      <b>{who(l.userId)}</b>{" "}
                      <span className="text-gray-500">{l.action.toLowerCase().replace(/_/g, " ")}</span>
                    </p>
                    <p className="truncate text-xs text-gray-400">{l.details ?? ""}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}