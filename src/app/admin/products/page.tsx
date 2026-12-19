import { prisma } from "@/lib/prisma";
import { createProduct, deleteProduct } from "@/app/actions/ops";

const inp = "border rounded-lg px-3 py-2 text-sm";

export default async function ProductsPage() {
  const [products, shops] = await Promise.all([
    prisma.product.findMany({ include: { shop: true }, orderBy: { name: "asc" } }),
    prisma.shop.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Products</h1>

      <form action={createProduct} className="flex flex-wrap gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <select name="shopId" required className={inp}>
          <option value="">Select shop</option>
          {shops.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <input name="name" placeholder="Product name" required className={inp} />
        <input name="sku" placeholder="SKU" className={inp} />
        <input name="price" type="number" step="0.01" placeholder="Price ($)" required className={inp} />
        <button className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white">Add Product</button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-xs uppercase text-gray-500">
            <tr><th className="p-4">Product</th><th className="p-4">SKU</th><th className="p-4">Shop</th>
              <th className="p-4">Price</th><th className="p-4"></th></tr>
          </thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-gray-400">No products yet</td></tr>}
            {products.map((p) => (
              <tr key={p.id} className="border-b last:border-0">
                <td className="p-4 font-semibold">{p.name}</td>
                <td className="p-4">{p.sku ?? "-"}</td>
                <td className="p-4">{p.shop.name}</td>
                <td className="p-4">${p.price.toFixed(2)}</td>
                <td className="p-4">
                  <form action={deleteProduct.bind(null, p.id)}>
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