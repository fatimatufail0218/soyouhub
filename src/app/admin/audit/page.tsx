import { prisma } from "@/lib/prisma";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, Badge } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

function toneFor(action: string): "green" | "red" | "blue" | "amber" | "gray" {
  if (action.endsWith("CREATED") || action.endsWith("APPROVED")) return "green";
  if (action.endsWith("DELETED") || action.endsWith("SUSPENDED")) return "red";
  if (action.endsWith("UPDATED") || action.endsWith("STATUS")) return "blue";
  if (action.endsWith("ASSIGNED")) return "amber";
  return "gray";
}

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
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown";

  return (
    <div className="space-y-5">
      <PageHeader title="Audit Log" subtitle="Who changed what, and when." icon="audit" />

      <Toolbar q={q} placeholder="Search action or details" clearHref="/admin/audit" />

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>When</th>
            <th className={th}>User</th>
            <th className={th}>Action</th>
            <th className={th}>Details</th>
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 && <EmptyRow cols={4} text="No activity found" />}
          {logs.map((l) => (
            <tr key={l.id} className={row}>
              <td className={`${td} whitespace-nowrap text-gray-500`}>
                {l.createdAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
              </td>
              <td className={`${td} font-semibold`}>{name(l.userId)}</td>
              <td className={td}><Badge tone={toneFor(l.action)}>{l.action.replace(/_/g, " ")}</Badge></td>
              <td className={`${td} text-gray-500`}>{l.details ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/audit" params={{ q }} />
    </div>
  );
}