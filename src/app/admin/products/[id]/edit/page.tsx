import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateProduct } from "@/app/actions/ops";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, shops] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.shop.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!p) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Edit Product</h1>
      <form action={updateProduct.bind(null, p.id)} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><label className={lbl}>Shop</label>
          <select name="shopId" defaultValue={p.shopId} className={inp}>
            {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select></div>
        <div><label className={lbl}>Product name</label>
          <input name="name" defaultValue={p.name} required className={inp} /></div>
        <div><label className={lbl}>SKU</label>
          <input name="sku" defaultValue={p.sku ?? ""} className={inp} /></div>
        <div><label className={lbl}>Price ($)</label>
          <input name="price" type="number" step="0.01" defaultValue={p.price} required className={inp} /></div>
        <div className="flex gap-3">
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Save</button>
          <Link href="/admin/products" className="rounded-full border px-5 py-2 text-sm font-bold">Cancel</Link>
        </div>
      </form>
    </div>
  );
}