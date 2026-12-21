import { prisma } from "@/lib/prisma";
import { currentHost } from "@/lib/currentHost";
import Icon from "@/components/Icon";

export default async function HostShops() {
  const host = await currentHost();
  const links = await prisma.shopHost.findMany({
    where: { hostId: host?.id ?? "none" },
    include: { shop: { include: { client: true, products: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">My Shops</h1>

      {links.length === 0 && (
        <div className="rounded-2xl border bg-white p-10 text-center text-sm text-gray-400">
          No shops assigned to you yet.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map(({ shop }) => (
          <div key={shop.id} className="rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon name="shops" />
              </span>
              <span className="rounded-full bg-black px-3 py-1 text-[11px] font-bold text-white">
                {shop.platform === "TIKTOK" ? "TikTok Shop" : "YouTube"}
              </span>
            </div>
            <p className="mt-4 text-lg font-black">{shop.name}</p>
            <p className="text-sm text-gray-500">{shop.client.companyName}</p>

            <p className="mb-2 mt-4 text-xs font-semibold uppercase text-gray-400">
              Products ({shop.products.length})
            </p>
            {shop.products.length === 0 ? (
              <p className="text-sm text-gray-400">No products yet.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {shop.products.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span className="truncate pr-3">{p.name}</span>
                    <span className="font-semibold">${p.price.toFixed(2)}</span>
                  </li>
                ))}
                {shop.products.length > 5 && (
                  <li className="text-xs text-gray-400">+{shop.products.length - 5} more</li>
                )}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}