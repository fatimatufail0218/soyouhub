import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentHost } from "@/lib/currentHost";
import StatCard from "@/components/StatCard";
import Icon from "@/components/Icon";

const badge: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  LIVE: "bg-red-100 text-red-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-200 text-gray-600",
};

const fmt = (d: Date) => d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export default async function HostHome() {
  const session = await auth();
  const first = (session?.user?.name ?? "").split(" ")[0] || "there";
  const host = await currentHost();
  const hid = host?.id ?? "none";

  const [all, shopLinks] = await Promise.all([
    prisma.liveSession.findMany({
      where: { hostId: hid },
      include: { shop: { include: { client: true } } },
      orderBy: { scheduledAt: "asc" },
    }),
    prisma.shopHost.count({ where: { hostId: hid } }),
  ]);

  const active = all.filter((x) => x.status === "SCHEDULED" || x.status === "LIVE");
  const past = all.filter((x) => x.status === "COMPLETED" || x.status === "CANCELLED").reverse();
  const liveNow = all.find((x) => x.status === "LIVE");
  const next = liveNow ?? active[0];
  const completed = all.filter((x) => x.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-black p-6 text-white md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-red-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-red-800/30 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            {liveNow && (
              <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> YOU ARE LIVE
              </span>
            )}
            <h1 className="text-3xl font-black tracking-tight md:text-4xl">Hey {first}, ready to go live?</h1>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Your schedule, shops and products in one place.
            </p>
          </div>
          <Link href="/host/shops" className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold backdrop-blur hover:bg-white/25">
            View my shops
          </Link>
        </div>
      </section>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming" value={active.length} hint="Scheduled or live" icon="calendar" tone="red" />
        <StatCard label="Completed" value={completed} hint="Lives done" icon="sessions" tone="green" />
        <StatCard label="My shops" value={shopLinks} hint="Assigned to you" icon="shops" tone="blue" />
        <StatCard label="Hourly rate" value={`$${host?.rate ?? 0}`} hint="Set by agency" icon="revenue" tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Next live */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-black uppercase">{liveNow ? "Live now" : "Next live"}</h2>
          {next ? (
            <div className="rounded-2xl bg-gradient-to-br from-gray-900 to-black p-5 text-white">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Icon name="clock" size={14} /> {fmt(next.scheduledAt)}
              </span>
              <p className="mt-4 text-xl font-black leading-tight">{next.title}</p>
              <p className="mt-1 text-sm text-white/70">
                {next.shop.name} · {next.shop.client.companyName}
              </p>
              <span className="mt-4 inline-block rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
                {next.shop.platform === "TIKTOK" ? "TikTok Shop" : "YouTube"}
              </span>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-gray-400">No upcoming live. Enjoy the break.</p>
          )}
        </section>

        {/* Upcoming list */}
        <section className="rounded-2xl border bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 font-black uppercase">My schedule</h2>
          {active.length === 0 ? (
            <p className="py-10 text-center text-sm text-gray-400">Nothing scheduled yet.</p>
          ) : (
            <ul className="divide-y">
              {active.map((x) => (
                <li key={x.id} className="flex items-center gap-4 py-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Icon name="sessions" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{x.title}</p>
                    <p className="truncate text-xs text-gray-500">{x.shop.name}</p>
                  </div>
                  <div className="text-right">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badge[x.status]}`}>{x.status}</span>
                    <p className="mt-1 text-xs text-gray-400">{fmt(x.scheduledAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Past sessions */}
      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-black uppercase">Past sessions</h2>
        {past.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-400">No past sessions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-gray-500">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Shop</th>
                  <th className="p-3">When</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {past.slice(0, 8).map((x) => (
                  <tr key={x.id} className="border-b last:border-0">
                    <td className="p-3 font-semibold">{x.title}</td>
                    <td className="p-3">{x.shop.name}</td>
                    <td className="p-3">{fmt(x.scheduledAt)}</td>
                    <td className="p-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${badge[x.status]}`}>{x.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}