import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";

export default async function MySessions() {
  const client = await currentClient();
  const sessions = await prisma.liveSession.findMany({
    where: { shop: { clientId: client?.id ?? "none" } },
    include: { shop: true, host: true },
    orderBy: { scheduledAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Live Sessions</h1>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">Title</th><th className="p-4">Shop</th><th className="p-4">Host</th>
              <th className="p-4">When</th><th className="p-4">Status</th></tr>
          </thead>
          <tbody>
            {sessions.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-gray-400">No sessions yet</td></tr>}
            {sessions.map((x) => (
              <tr key={x.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{x.title}</td>
                <td className="p-4">{x.shop.name}</td>
                <td className="p-4">{x.host?.name ?? "-"}</td>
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