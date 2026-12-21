import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createHost, deleteHost } from "@/app/actions/ops";
import PasswordInput from "@/components/PasswordInput";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import AddPanel from "@/components/AddPanel";
import Avatar from "@/components/Avatar";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, btnEdit, btnDelete } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "rounded-lg border px-3 py-2 text-sm";

export default async function HostsPage({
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
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};

  const [hosts, total] = await Promise.all([
    prisma.host.findMany({
      where,
      include: { shops: { include: { shop: true } }, user: { select: { image: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.host.count({ where }),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Hosts" subtitle="Your live hosts and the shops they work on." icon="hosts" />

      <AddPanel label="Add host">
        <form action={createHost} className="flex flex-wrap items-start gap-3">
          <input name="name" placeholder="Name" required className={inp} />
          <input name="email" type="email" placeholder="Email" required className={inp} />
          <div className="w-56">
            <PasswordInput name="password" placeholder="Login password" required minLength={6} className="text-sm" />
          </div>
          <input name="phone" placeholder="Phone" className={inp} />
          <input name="rate" type="number" step="0.01" placeholder="Rate per hour ($)" className={inp} />
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Host</button>
        </form>
      </AddPanel>

      <Toolbar q={q} placeholder="Search name or email" clearHref="/admin/hosts" />

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Host</th>
            <th className={th}>Phone</th>
            <th className={th}>Rate</th>
            <th className={th}>Shops</th>
            <th className={th}></th>
          </tr>
        </thead>
        <tbody>
          {hosts.length === 0 && <EmptyRow cols={5} text="No hosts found" />}
          {hosts.map((h) => (
            <tr key={h.id} className={row}>
              <td className={td}>
                <div className="flex items-center gap-3">
                  <Avatar name={h.name} image={h.user?.image} size={36} />
                  <div>
                    <p className="font-bold">{h.name}</p>
                    <p className="text-xs text-gray-500">{h.email}</p>
                  </div>
                </div>
              </td>
              <td className={td}>{h.phone ?? "-"}</td>
              <td className={`${td} font-bold`}>${h.rate}/hr</td>
              <td className={td}>{h.shops.map((x) => x.shop.name).join(", ") || <span className="text-gray-400">None</span>}</td>
              <td className={td}>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/hosts/${h.id}/edit`} className={btnEdit}>Edit</Link>
                  <form action={deleteHost.bind(null, h.id)}>
                    <button className={btnDelete}>Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/hosts" params={{ q }} />
    </div>
  );
}