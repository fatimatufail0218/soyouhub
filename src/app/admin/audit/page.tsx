import { prisma } from "@/lib/prisma";

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const users = await prisma.user.findMany({ select: { id: true, name: true } });
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Audit Log</h1>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">When</th><th className="p-4">User</th><th className="p-4">Action</th><th className="p-4">Details</th></tr>
          </thead>
          <tbody>
            {logs.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-400">No activity yet</td></tr>}
            {logs.map((l) => (
              <tr key={l.id} className="border-b last:border-0">
                <td className="p-4">{l.createdAt.toLocaleString("en-US")}</td>
                <td className="p-4">{name(l.userId)}</td>
                <td className="p-4 font-semibold">{l.action}</td>
                <td className="p-4 text-gray-500">{l.details ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}