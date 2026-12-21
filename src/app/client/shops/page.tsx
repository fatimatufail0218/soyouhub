import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";
import Icon from "@/components/Icon";
import { PageHeader } from "@/components/ui";

export default async function MyShops() {
  const client = await currentClient();
  const shops = await prisma.shop.findMany({
    where: { clientId: client?.id ?? "none" },
    include: {
      products: true,
      hosts: { include: { host: true } },
      _count: { select: { sessions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="My Shops" subtitle="Your TikTok Shop and YouTube channels." icon="shops" />

      {shops.length === 0 && (
        <div className="rounded-2xl border bg-white p-10 text-center text-sm text-gray-400">
          No shops yet. Your agency will add them for you.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shops.map((s) => (
          <div key={s.id} className="rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Icon name="shops" />
              </span>
              <span className="rounded-full bg-black px-3 py-1 text-[11px] font-bold text-white">
                {s.platform === "TIKTOK" ? "TikTok Shop" : "YouTube"}
              </span>
            </div>
            <p className="mt-4 text-lg font-black">{s.name}</p>

            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-gray-50 py-3">
                <p className="text-xl font-black">{s.products.length}</p>
                <p className="text-xs text-gray-500">Products</p>
              </div>
              <div className="rounded-xl bg-gray-50 py-3">
                <p className="text-xl font-black">{s._count.sessions}</p>
                <p className="text-xs text-gray-500">Lives</p>
              </div>
            </div>

            <p className="mt-4 text-xs font-semibold uppercase text-gray-400">Hosts</p>
            <p className="text-sm">
              {s.hosts.map((h) => h.host.name).join(", ") || <span className="text-gray-400">Not assigned yet</span>}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}