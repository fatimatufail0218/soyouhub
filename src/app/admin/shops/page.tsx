import { prisma } from "@/lib/prisma";
import { createShop, deleteShop, assignHost } from "@/app/actions/ops";

const inp = "border rounded-lg px-3 py-2 text-sm";

export default async function ShopsPage() {
  const [shops, clients, hosts] = await Promise.all([
    prisma.shop.findMany({
      include: { client: true, hosts: { include: { host: true } }, _count: { select: { products: true } } },
      orderBy: { createdAt: "desc" },
    }),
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
          {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <select name="hostId" required className={inp}>
          <option value="">Select host</option>
          {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <button className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white">Assign Host</button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">Shop</th><th className="p-4">Client</th><th className="p-4">Platform</th>
              <th className="p-4">Hosts</th><th className="p-4">Products</th><th className="p-4"></th></tr>
          </thead>
          <tbody>
            {shops.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-400">No shops yet</td></tr>}
            {shops.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{x.name}</td>
                <td className="p-4">{x.client.companyName}</td>
                <td className="p-4">{x.platform}</td>
                <td className="p-4">{x.hosts.map((h) => h.host.name).join(", ") || "-"}</td>
                <td className="p-4">{x._count.products}</td>
                <td className="p-4">
                  <form action={deleteShop.bind(null, x.id)}>
                    <button className="text-xs font-bold text-red-600">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}