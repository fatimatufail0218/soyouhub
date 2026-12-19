import { prisma } from "@/lib/prisma";
import { createHost, deleteHost } from "@/app/actions/ops";

const inp = "border rounded-lg px-3 py-2 text-sm";

export default async function HostsPage() {
  const hosts = await prisma.host.findMany({
    include: { shops: { include: { shop: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Hosts</h1>

      <form action={createHost} className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <input name="name" placeholder="Name" required className={inp} />
        <input name="email" type="email" placeholder="Email" required className={inp} />
        <input name="password" type="password" minLength={6} placeholder="Login password" required className={inp} />
        <input name="phone" placeholder="Phone" className={inp} />
        <input name="rate" type="number" step="0.01" placeholder="Rate per hour ($)" className={inp} />
        <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Host</button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Phone</th>
              <th className="p-4">Rate</th><th className="p-4">Shops</th><th className="p-4"></th></tr>
          </thead>
          <tbody>
            {hosts.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-400">No hosts yet</td></tr>}
            {hosts.map((h) => (
              <tr key={h.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{h.name}</td>
                <td className="p-4">{h.email}</td>
                <td className="p-4">{h.phone ?? "-"}</td>
                <td className="p-4">${h.rate}</td>
                <td className="p-4">{h.shops.map((x) => x.shop.name).join(", ") || "-"}</td>
                <td className="p-4">
                  <form action={deleteHost.bind(null, h.id)}>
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