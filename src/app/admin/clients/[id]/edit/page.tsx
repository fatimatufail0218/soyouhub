import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateClient } from "@/app/actions/ops";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default async function EditClient({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await prisma.client.findUnique({ where: { id }, include: { user: true } });
  if (!c) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Edit Client</h1>
      <form action={updateClient.bind(null, c.id)} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><label className={lbl}>Company name</label>
          <input name="companyName" defaultValue={c.companyName} required className={inp} /></div>
        <div><label className={lbl}>Contact name</label>
          <input name="name" defaultValue={c.user.name} className={inp} /></div>
        <div><label className={lbl}>Phone</label>
          <input name="phone" defaultValue={c.phone ?? ""} className={inp} /></div>
        <div><label className={lbl}>Revenue share (%)</label>
          <input name="revenueShare" type="number" step="0.01" min="0" max="100"
            defaultValue={c.revenueShare} className={inp} /></div>
        <div className="flex gap-3">
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Save</button>
          <Link href="/admin/clients" className="rounded-full border px-5 py-2 text-sm font-bold">Cancel</Link>
        </div>
      </form>
    </div>
  );
}