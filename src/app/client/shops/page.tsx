import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";

export default async function MyShops() {
  const client = await currentClient();
  const shops = await prisma.shop.findMany({
    where: { clientId: client?.id ?? "none" },
    include: { _count: { select: { products: true, sessions: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">My Shops</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shops.length === 0 && <p className="text-gray-400">No shops assigned yet.</p>}
        {shops.map((s) => (
          <div key={s.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase text-red-600">{s.platform}</p>
            <p className="mt-1 text-lg font-black">{s.name}</p>
            <p className="mt-2 text-sm text-gray-500">
              {s._count.products} products · {s._count.sessions} sessions
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}