import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateHost } from "@/app/actions/ops";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default async function EditHost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const h = await prisma.host.findUnique({ where: { id } });
  if (!h) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Edit Host</h1>
      <form action={updateHost.bind(null, h.id)} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><label className={lbl}>Name</label>
          <input name="name" defaultValue={h.name} required className={inp} /></div>
        <div><label className={lbl}>Email (cannot be changed)</label>
          <input value={h.email} disabled className={`${inp} bg-gray-100`} /></div>
        <div><label className={lbl}>Phone</label>
          <input name="phone" defaultValue={h.phone ?? ""} className={inp} /></div>
        <div><label className={lbl}>Rate per hour ($)</label>
          <input name="rate" type="number" step="0.01" defaultValue={h.rate} className={inp} /></div>
        <div className="flex gap-3">
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Save</button>
          <Link href="/admin/hosts" className="rounded-full border px-5 py-2 text-sm font-bold">Cancel</Link>
        </div>
      </form>
    </div>
  );
}