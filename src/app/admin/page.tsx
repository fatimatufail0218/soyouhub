import StatCard from "@/components/StatCard";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const [total, active, pending] = await Promise.all([
    prisma.client.count(),
    prisma.user.count({ where: { role: "CLIENT", status: "ACTIVE" } }),
    prisma.user.count({ where: { role: "CLIENT", status: "PENDING" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Clients" value={total} />
        <StatCard label="Active Clients" value={active} />
        <StatCard label="Pending Approvals" value={pending} />
        <StatCard label="Total Sales" value="$0" hint="Sample data" />
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="font-bold">Live Analytics</h2>
        <p className="mt-2 text-sm text-gray-500">
          Charts will appear here once TikTok Shop and YouTube are connected.
        </p>
      </div>
    </div>
  );
}