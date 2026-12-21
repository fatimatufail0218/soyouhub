import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { setClientStatus } from "@/app/actions/clients";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import Avatar from "@/components/Avatar";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, Badge, btnEdit } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const STATUSES = ["PENDING", "ACTIVE", "SUSPENDED"] as const;
const tone: Record<string, "green" | "amber" | "red"> = {
  ACTIVE: "green", PENDING: "amber", SUSPENDED: "red",
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const status = (STATUSES as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined;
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

  const [clients, total, cAll, cPending, cActive, cSuspended] = await Promise.all([
    prisma.client.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.client.count({ where }),
    prisma.client.count(),
    prisma.client.count({ where: { user: { status: "PENDING" } } }),
    prisma.client.count({ where: { user: { status: "ACTIVE" } } }),
    prisma.client.count({ where: { user: { status: "SUSPENDED" } } }),
  ]);

  const tabs = [
    { label: "All", value: "", count: cAll },
    { label: "Pending", value: "PENDING", count: cPending },
    { label: "Active", value: "ACTIVE", count: cActive },
    { label: "Suspended", value: "SUSPENDED", count: cSuspended },
  ];

  return (
    <div className="space-y-5">
      <PageHeader title="Clients" subtitle="Approve brands and set their revenue share." icon="clients" />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = (status ?? "") === t.value;
          const href = `/admin/clients${t.value ? `?status=${t.value}` : ""}`;
          return (
            <Link
              key={t.label}
              href={href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-black text-white" : "border bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {t.label} <span className={active ? "text-red-400" : "text-gray-400"}>{t.count}</span>
            </Link>
          );
        })}
      </div>

      <Toolbar q={q} placeholder="Search company, name or email" clearHref="/admin/clients">
        {status && <input type="hidden" name="status" value={status} />}
      </Toolbar>

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Company</th>
            <th className={th}>Contact</th>
            <th className={th}>Share</th>
            <th className={th}>Status</th>
            <th className={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {clients.length === 0 && <EmptyRow cols={5} text="No clients found" />}
          {clients.map((c) => (
            <tr key={c.id} className={row}>
              <td className={td}>
                <div className="flex items-center gap-3">
                  <Avatar name={c.companyName} size={36} />
                  <div>
                    <p className="font-bold">{c.companyName}</p>
                    <p className="text-xs text-gray-500">{c.phone ?? "No phone"}</p>
                  </div>
                </div>
              </td>
              <td className={td}>
                <p className="font-semibold">{c.user.name}</p>
                <p className="text-xs text-gray-500">{c.user.email}</p>
              </td>
              <td className={`${td} font-bold`}>{c.revenueShare}%</td>
              <td className={td}><Badge tone={tone[c.user.status]}>{c.user.status}</Badge></td>
              <td className={td}>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/clients/${c.id}/edit`} className={btnEdit}>Edit</Link>
                  {c.user.status !== "ACTIVE" && (
                    <form action={setClientStatus.bind(null, c.userId, "ACTIVE")}>
                      <button className="rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white hover:bg-green-700">
                        Approve
                      </button>
                    </form>
                  )}
                  {c.user.status !== "SUSPENDED" && (
                    <form action={setClientStatus.bind(null, c.userId, "SUSPENDED")}>
                      <button className="rounded-full px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50">
                        Suspend
                      </button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/clients" params={{ q, status }} />
    </div>
  );
}