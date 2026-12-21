import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";
import Pagination from "@/components/Pagination";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, Badge } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const tone: Record<string, "blue" | "red" | "green" | "gray"> = {
  SCHEDULED: "blue", LIVE: "red", COMPLETED: "green", CANCELLED: "gray",
};

export default async function MySessions({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const view = ["upcoming", "past"].includes(sp.view ?? "") ? sp.view! : "all";
  const page = parsePage(sp.page);

  const client = await currentClient();
  const base: any = { shop: { clientId: client?.id ?? "none" } };
  const where: any =
    view === "upcoming"
      ? { ...base, status: { in: ["SCHEDULED", "LIVE"] } }
      : view === "past"
      ? { ...base, status: { in: ["COMPLETED", "CANCELLED"] } }
      : base;

  const [sessions, total, cAll, cUp, cPast] = await Promise.all([
    prisma.liveSession.findMany({
      where,
      include: { shop: true, host: true },
      orderBy: { scheduledAt: view === "past" ? "desc" : "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.liveSession.count({ where }),
    prisma.liveSession.count({ where: base }),
    prisma.liveSession.count({ where: { ...base, status: { in: ["SCHEDULED", "LIVE"] } } }),
    prisma.liveSession.count({ where: { ...base, status: { in: ["COMPLETED", "CANCELLED"] } } }),
  ]);

  const tabs = [
    { label: "All", value: "all", count: cAll },
    { label: "Upcoming", value: "upcoming", count: cUp },
    { label: "Past", value: "past", count: cPast },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Live Sessions" subtitle="Your scheduled and past lives." icon="sessions" />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = view === t.value;
          return (
            <Link
              key={t.value}
              href={`/client/sessions?view=${t.value}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-black text-white" : "border bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t.label} <span className={active ? "text-red-400" : "text-gray-400"}>{t.count}</span>
            </Link>
          );
        })}
      </div>

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Session</th>
            <th className={th}>Host</th>
            <th className={th}>When</th>
            <th className={th}>Status</th>
          </tr>
        </thead>
        <tbody>
          {sessions.length === 0 && <EmptyRow cols={4} text="No sessions found" />}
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
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/client/sessions" params={{ view }} />
    </div>
  );
}