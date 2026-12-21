import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";
import StatCard from "@/components/StatCard";
import Icon from "@/components/Icon";

const bars = [30, 45, 38, 60, 55, 74, 66]; // sample data
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function ClientPage() {
  const session = await auth();
  const first = (session?.user?.name ?? "").split(" ")[0] || "there";
  const client = await currentClient();
  const cid = client?.id ?? "none";

  const [shops, products, upcomingCount, upcoming] = await Promise.all([
    prisma.shop.count({ where: { clientId: cid } }),
    prisma.product.count({ where: { shop: { clientId: cid } } }),
    prisma.liveSession.count({ where: { shop: { clientId: cid }, status: { in: ["SCHEDULED", "LIVE"] } } }),
    prisma.liveSession.findMany({
      where: { shop: { clientId: cid }, status: { in: ["SCHEDULED", "LIVE"] } },
      include: { shop: true, host: true },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
  ]);
  const max = Math.max(...bars);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-black p-6 text-white md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-red-600/40 blur-3xl" />
        <div className="relative">
          <h1 className="text-3xl font-black tracking-tight md:text-4xl">Welcome, {first}</h1>
          <p className="mt-2 max-w-md text-sm text-white/70">
            {client?.companyName ? `${client.companyName}: ` : ""}track your shops, live sessions and sales here.
          </p>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My shops" value={shops} icon="shops" tone="blue" />
        <StatCard label="Products" value={products} icon="products" tone="green" />
        <StatCard label="Upcoming lives" value={upcomingCount} icon="sessions" tone="red" />
        <StatCard label="Revenue share" value={`${client?.revenueShare ?? 0}%`} hint="Your agreed share" icon="revenue" tone="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-black uppercase">Sales this week</h2>
              <p className="text-xs text-gray-400">Sample data until your shops are connected.</p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500">Sample</span>
          </div>
          <div className="flex h-44 items-end gap-3">
            {bars.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="w-full rounded-t-lg bg-gradient-to-t from-red-700 to-red-400 opacity-80"
                  style={{ height: `${(v / max) * 100}%` }} />
                <span className="text-[11px] text-gray-400">{days[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-black uppercase">Next lives</h2>
            <Link href="/client/sessions" className="text-xs font-bold text-red-600 hover:underline">View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">No upcoming sessions.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((x) => (
                <li key={x.id} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Icon name="calendar" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{x.title}</p>
                    <p className="truncate text-xs text-gray-500">
                      {x.scheduledAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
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