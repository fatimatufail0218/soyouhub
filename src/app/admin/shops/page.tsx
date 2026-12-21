import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createShop, deleteShop, assignHost } from "@/app/actions/ops";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import AddPanel from "@/components/AddPanel";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, Badge, btnEdit, btnDelete } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "rounded-lg border px-3 py-2 text-sm";
const pill = "rounded-full border bg-white px-4 py-2 text-sm";
const PLATFORMS = ["TIKTOK", "YOUTUBE"];

export default async function ShopsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; platform?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const platform = PLATFORMS.includes(sp.platform ?? "") ? sp.platform : undefined;
  const page = parsePage(sp.page);

  const where: any = { AND: [] };
  if (q) {
    where.AND.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { client: { companyName: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (platform) where.AND.push({ platform });

  const [shops, total, allShops, clients, hosts] = await Promise.all([
    prisma.shop.findMany({
      where,
      include: { client: true, hosts: { include: { host: true } }, _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.shop.count({ where }),
    prisma.shop.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.client.findMany({ orderBy: { companyName: "asc" } }),
    prisma.host.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Shops" subtitle="TikTok Shop and YouTube channels of your clients." icon="shops" />

      <div className="grid items-start gap-3 md:grid-cols-2">
        <AddPanel label="Add shop">
          <form action={createShop} className="flex flex-wrap gap-3">
            <select name="clientId" required className={inp}>
              <option value="">Select client</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
            </select>
            <input name="name" placeholder="Shop name" required className={inp} />
            <select name="platform" className={inp}>
              <option value="TIKTOK">TikTok Shop</option>
              <option value="YOUTUBE">YouTube</option>
            </select>
            <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Shop</button>
          </form>
        </AddPanel>

        <AddPanel label="Assign host to shop">
          <form action={assignHost} className="flex flex-wrap gap-3">
            <select name="shopId" required className={inp}>
              <option value="">Select shop</option>
              {allShops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
            <select name="hostId" required className={inp}>
              <option value="">Select host</option>
              {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
            </select>
            <button className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white">Assign</button>
          </form>
        </AddPanel>
      </div>

      <Toolbar q={q} placeholder="Search shop or client" clearHref="/admin/shops">
        <select name="platform" defaultValue={platform ?? ""} className={pill}>
          <option value="">All platforms</option>
          <option value="TIKTOK">TikTok Shop</option>
          <option value="YOUTUBE">YouTube</option>
        </select>
      </Toolbar>

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Shop</th>
            <th className={th}>Client</th>
            <th className={th}>Platform</th>
            <th className={th}>Hosts</th>
            <th className={th}>Products</th>
            <th className={th}></th>
          </tr>
        </thead>
        <tbody>
          {shops.length === 0 && <EmptyRow cols={6} text="No shops found" />}
          {shops.map((x) => (
            <tr key={x.id} className={row}>
              <td className={`${td} font-bold`}>{x.name}</td>
              <td className={td}>{x.client.companyName}</td>
              <td className={td}>
                <Badge tone={x.platform === "TIKTOK" ? "dark" : "red"}>
                  {x.platform === "TIKTOK" ? "TikTok Shop" : "YouTube"}
                </Badge>
              </td>
              <td className={td}>{x.hosts.map((h) => h.host.name).join(", ") || <span className="text-gray-400">None</span>}</td>
              <td className={td}>{x._count.products}</td>
              <td className={td}>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/shops/${x.id}/edit`} className={btnEdit}>Edit</Link>
                  <form action={deleteShop.bind(null, x.id)}>
                    <button className={btnDelete}>Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/shops" params={{ q, platform }} />
    </div>
  );
}