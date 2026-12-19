import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateShop } from "@/app/actions/ops";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default async function EditShop({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [shop, clients] = await Promise.all([
    prisma.shop.findUnique({ where: { id } }),
    prisma.client.findMany({ orderBy: { companyName: "asc" } }),
  ]);
  if (!shop) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Edit Shop</h1>
      <form action={updateShop.bind(null, shop.id)} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><label className={lbl}>Client</label>
          <select name="clientId" defaultValue={shop.clientId} className={inp}>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
          </select></div>
        <div><label className={lbl}>Shop name</label>
          <input name="name" defaultValue={shop.name} required className={inp} /></div>
        <div><label className={lbl}>Platform</label>
          <select name="platform" defaultValue={shop.platform} className={inp}>
            <option value="TIKTOK">TikTok Shop</option>
            <option value="YOUTUBE">YouTube</option>
          </select></div>
        <div className="flex gap-3">
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Save</button>
          <Link href="/admin/shops" className="rounded-full border px-5 py-2 text-sm font-bold">Cancel</Link>
        </div>
      </form>
    </div>
  );
}