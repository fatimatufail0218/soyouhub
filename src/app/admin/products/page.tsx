import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createProduct, deleteProduct } from "@/app/actions/ops";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import AddPanel from "@/components/AddPanel";
import Icon from "@/components/Icon";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow, btnEdit, btnDelete } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

const inp = "rounded-lg border px-3 py-2 text-sm";
const pill = "rounded-full border bg-white px-4 py-2 text-sm";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; shop?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const shop = sp.shop || undefined;
  const page = parsePage(sp.page);

  const where: any = { AND: [] };
  if (q) {
    where.AND.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (shop) where.AND.push({ shopId: shop });

  const [products, total, shops] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { shop: true },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    prisma.shop.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Products" subtitle="Items your clients sell during lives." icon="products" />

      <AddPanel label="Add product">
        <form action={createProduct} className="flex flex-wrap gap-3">
          <select name="shopId" required className={inp}>
            <option value="">Select shop</option>
            {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <input name="name" placeholder="Product name" required className={inp} />
          <input name="sku" placeholder="SKU" className={inp} />
          <input name="price" type="number" step="0.01" placeholder="Price ($)" required className={inp} />
          <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Product</button>
        </form>
      </AddPanel>

      <Toolbar q={q} placeholder="Search product or SKU" clearHref="/admin/products">
        <select name="shop" defaultValue={shop ?? ""} className={pill}>
          <option value="">All shops</option>
          {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </Toolbar>

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Product</th>
            <th className={th}>SKU</th>
            <th className={th}>Shop</th>
            <th className={th}>Price</th>
            <th className={th}></th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && <EmptyRow cols={5} text="No products found" />}
          {products.map((p) => (
            <tr key={p.id} className={row}>
              <td className={td}>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <Icon name="products" size={16} />
                  </span>
                  <span className="font-bold">{p.name}</span>
                </div>
              </td>
              <td className={`${td} font-mono text-xs text-gray-500`}>{p.sku ?? "-"}</td>
              <td className={td}>{p.shop.name}</td>
              <td className={`${td} font-bold`}>${p.price.toFixed(2)}</td>
              <td className={td}>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/products/${p.id}/edit`} className={btnEdit}>Edit</Link>
                  <form action={deleteProduct.bind(null, p.id)}>
                    <button className={btnDelete}>Delete</button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/admin/products" params={{ q, shop }} />
    </div>
  );
}