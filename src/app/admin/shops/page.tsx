import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createShop, deleteShop, assignHost } from "@/app/actions/ops";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "border rounded-lg px-3 py-2 text-sm";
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
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Shops</h1>

      <form action={createShop} className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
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

      <form action={assignHost} className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <select name="shopId" required className={inp}>
          <option value="">Select shop</option>
          {allShops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <select name="hostId" required className={inp}>
          <option value="">Select host</option>
          {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <button className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white">Assign Host</button>
      </form>

      <Toolbar q={q} placeholder="Search shop or client" clearHref="/admin/shops">
        <select name="platform" defaultValue={platform ?? ""} className={inp}>
          <option value="">All platforms</option>
          <option value="TIKTOK">TikTok Shop</option>
          <option value="YOUTUBE">YouTube</option>
        </select>
      </Toolbar>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Shop</th>
              <th className="p-4">Client</th>
              <th className="p-4">Platform</th>
              <th className="p-4">Hosts</th>
              <th className="p-4">Products</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {shops.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-gray-400">No shops found</td></tr>
            )}
            {shops.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{x.name}</td>
                <td className="p-4">{x.client.companyName}</td>
                <td className="p-4">{x.platform}</td>
                <td className="p-4">{x.hosts.map((h) => h.host.name).join(", ") || "-"}</td>
                <td className="p-4">{x._count.products}</td>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Link href={`/admin/shops/${x.id}/edit`} className="text-xs font-bold text-blue-600">
                      Edit
                    </Link>
                    <form action={deleteShop.bind(null, x.id)}>
                      <button className="text-xs font-bold text-red-600">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} total={total} path="/admin/shops" params={{ q, platform }} />
    </div>
  );
}