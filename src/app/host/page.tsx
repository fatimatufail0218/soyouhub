import { prisma } from "@/lib/prisma";
import { currentHost } from "@/lib/currentHost";
import StatCard from "@/components/StatCard";

export default async function HostHome() {
  const host = await currentHost();
  const sessions = await prisma.liveSession.findMany({
    where: { hostId: host?.id ?? "none" },
    include: { shop: true },
    orderBy: { scheduledAt: "asc" },
  });
  const upcoming = sessions.filter((x) => x.status === "SCHEDULED" || x.status === "LIVE");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">My Sessions</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming" value={upcoming.length} />
        <StatCard label="Completed" value={sessions.filter((x) => x.status === "COMPLETED").length} />
        <StatCard label="Total" value={sessions.length} />
      </div>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">Title</th><th className="p-4">Shop</th><th className="p-4">When</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody>
            {sessions.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-400">No sessions assigned yet</td></tr>}
            {sessions.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{x.title}</td>
                <td className="p-4">{x.shop.name}</td>
                <td className="p-4">{x.scheduledAt.toLocaleString("en-US")}</td>
                <td className="p-4">{x.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}