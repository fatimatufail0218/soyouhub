import { prisma } from "@/lib/prisma";
import { setClientStatus } from "@/app/actions/clients";

const badge: Record<string, string> = {
  ACTIVE: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  SUSPENDED: "bg-red-100 text-red-700",
};

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Clients</h1>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Company</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Email</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.length === 0 && (
              <tr><td colSpan={5} className="p-6 text-center text-gray-400">No clients yet</td></tr>
            )}
            {clients.map((c) => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{c.companyName}</td>
                <td className="p-4">{c.user.name}</td>
                <td className="p-4">{c.user.email}</td>
                <td className="p-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[c.user.status]}`}>
                    {c.user.status}
                  </span>
                </td>
                <td className="p-4">
                  {c.user.status !== "ACTIVE" && (
                    <form action={setClientStatus.bind(null, c.userId, "ACTIVE")} className="inline">
                      <button className="mr-2 rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white">
                        Approve
                      </button>
                    </form>
                  )}
                  {c.user.status !== "SUSPENDED" && (
                    <form action={setClientStatus.bind(null, c.userId, "SUSPENDED")} className="inline">
                      <button className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                        Suspend
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}