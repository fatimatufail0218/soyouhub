"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";

const inp =
  "w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100";
const lbl = "mb-1.5 block text-sm font-semibold";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <AuthShell>
      <h1 className="text-4xl font-black tracking-tight">Join SoYouHub</h1>
      <p className="mt-2 text-sm text-gray-500">Create your brand account. We approve it within 24 hours.</p>

      <form action={action} className="mt-8 space-y-4">
        <div>
          <label className={lbl}>Your name</label>
          <input name="name" placeholder="Full name" required className={inp} />
        </div>
        <div>
          <label className={lbl}>Company / Brand</label>
          <input name="companyName" placeholder="Brand name" required className={inp} />
        </div>
        <div>
          <label className={lbl}>Email</label>
          <input name="email" type="email" placeholder="you@company.com" required className={inp} />
        </div>
        <div>
          <label className={lbl}>Password</label>
          <PasswordInput unstyled name="password" placeholder="At least 6 characters" required minLength={6} className={inp} />
        </div>

        {state?.error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
        )}
        {state?.success && (
          <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{state.success}</p>
        )}

        <button
          disabled={pending}
          className="w-full rounded-full bg-red-600 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? "Please wait..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-red-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}