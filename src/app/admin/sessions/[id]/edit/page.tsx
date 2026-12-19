import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateSession } from "@/app/actions/ops";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default async function EditSession({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [x, shops, hosts] = await Promise.all([
    prisma.liveSession.findUnique({ where: { id } }),
    prisma.shop.findMany({ orderBy: { name: "asc" } }),
    prisma.host.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!x) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Edit Session</h1>
      <form action={updateSession.bind(null, x.id)} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><label className={lbl}>Title</label>
          <input name="title" defaultValue={x.title} required className={inp} /></div>
        <div><label className={lbl}>Shop</label>
          <select name="shopId" defaultValue={x.shopId} className={inp}>
            {shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select></div>
        <div><label className={lbl}>Host</label>
          <select name="hostId" defaultValue={x.hostId ?? ""} className={inp}>
            <option value="">No host yet</option>
            {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select></div>
        <div><label className={lbl}>Date & time</label>
          <input name="scheduledAt" type="datetime-local"
            defaultValue={x.scheduledAt.toISOString().slice(0, 16)} required className={inp} /></div>
        <div className="flex gap-3">
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Save</button>
          <Link href="/admin/sessions" className="rounded-full border px-5 py-2 text-sm font-bold">Cancel</Link>
        </div>
      </form>
    </div>
  );
}