import { prisma } from "@/lib/prisma";
import { currentClient } from "@/lib/currentClient";
import Toolbar from "@/components/Toolbar";
import Pagination from "@/components/Pagination";
import Icon from "@/components/Icon";
import { PageHeader, TableCard, th, td, row, thead, EmptyRow } from "@/components/ui";
import { PAGE_SIZE, parsePage } from "@/lib/paginate";

export default async function ClientProducts({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const page = parsePage(sp.page);
  const client = await currentClient();

  const where: any = { shop: { clientId: client?.id ?? "none" } };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { shop: true },
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  return (
    <div className="space-y-5">
      <PageHeader title="Products" subtitle="Items listed in your shops." icon="products" />
      <Toolbar q={q} placeholder="Search product or SKU" clearHref="/client/products" />

      <TableCard>
        <thead className={thead}>
          <tr>
            <th className={th}>Product</th>
            <th className={th}>SKU</th>
            <th className={th}>Shop</th>
            <th className={th}>Price</th>
          </tr>
        </thead>
        <tbody>
          {products.length === 0 && <EmptyRow cols={4} text="No products found" />}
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
            </tr>
          ))}
        </tbody>
      </TableCard>

      <Pagination page={page} total={total} path="/client/products" params={{ q }} />
    </div>
  );
}