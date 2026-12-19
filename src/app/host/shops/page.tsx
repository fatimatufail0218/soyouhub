import { prisma } from "@/lib/prisma";
import { currentHost } from "@/lib/currentHost";

export default async function HostShops() {
  const host = await currentHost();
  const links = await prisma.shopHost.findMany({
    where: { hostId: host?.id ?? "none" },
    include: { shop: { include: { client: true, products: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">My Shops</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.length === 0 && <p className="text-gray-400">No shops assigned yet.</p>}
        {links.map(({ shop }) => (
          <div key={shop.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-red-600">{shop.platform}</p>
            <p className="mt-1 text-lg font-black">{shop.name}</p>
            <p className="text-sm text-gray-500">{shop.client.companyName}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {shop.products.map((p) => (
                <li key={p.id}>{p.name} · ${p.price.toFixed(2)}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}