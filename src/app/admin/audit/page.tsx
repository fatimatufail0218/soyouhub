import { prisma } from "@/lib/prisma";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

export default async function AuditPage({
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
          { action: { contains: q, mode: "insensitive" } },
          { details: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [logs, total, users] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
    prisma.user.findMany({ select: { id: true, name: true } }),
  ]);
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Audit Log</h1>

      <Toolbar q={q} placeholder="Search action or details" clearHref="/admin/audit" />

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">When</th>
              <th className="p-4">User</th>
              <th className="p-4">Action</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-center text-gray-400">No activity found</td></tr>
            )}
            {logs.map((l) => (
              <tr key={l.id} className="border-b last:border-0">
                <td className="p-4">{l.createdAt.toLocaleString("en-US")}</td>
                <td className="p-4">{name(l.userId)}</td>
                <td className="p-4 font-semibold">{l.action}</td>
                <td className="p-4 text-gray-500">{l.details ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} total={total} path="/admin/audit" params={{ q }} />
    </div>
  );
}