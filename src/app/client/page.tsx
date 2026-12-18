import StatCard from "@/components/StatCard";
import { auth } from "@/auth";

export default async function ClientPage() {
  const session = await auth();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black uppercase">Welcome, {session?.user?.name}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Sales" value="$0" hint="Sample data" />
        <StatCard label="Live Sessions" value={0} hint="Sample data" />
        <StatCard label="Connected Shops" value={0} />
        <StatCard label="Revenue Share Due" value="$0" hint="Sample data" />
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="font-bold">Your Analytics</h2>
        <p className="mt-2 text-sm text-gray-500">
          Sales and live analytics will appear here once your shops are connected.
        </p>
      </div>
    </div>
  );
}