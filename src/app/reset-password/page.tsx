import Link from "next/link";
import ResetForm from "./ResetForm";

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      {token ? (
        <ResetForm token={token} />
      ) : (
        <div className="w-full max-w-sm bg-white rounded-2xl p-8 space-y-4">
          <p className="text-sm text-red-600">Invalid reset link.</p>
          <Link href="/forgot-password" className="text-red-600 font-semibold text-sm">
            Request a new one
          </Link>
        </div>
      )}
    </main>
  );
}