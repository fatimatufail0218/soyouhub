"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import AuthShell from "@/components/AuthShell";
import PasswordInput from "@/components/PasswordInput";

const inp =
  "w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-red-600 focus:bg-white focus:ring-2 focus:ring-red-100";
const lbl = "mb-1.5 block text-sm font-semibold";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <AuthShell>
      <h1 className="text-4xl font-black tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-gray-500">Log in to manage your live commerce.</p>

      <form action={action} className="mt-8 space-y-5">
        <div>
          <label className={lbl}>Email</label>
          <input name="email" type="email" placeholder="you@company.com" required className={inp} />
        </div>
        <div>
          <label className={lbl}>Password</label>
          <PasswordInput unstyled name="password" placeholder="Enter your password" required className={inp} />
          <div className="mt-2 text-right">
            <Link href="/forgot-password" className="text-xs font-semibold text-red-600 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        {state?.error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
        )}

        <button
          disabled={pending}
          className="w-full rounded-full bg-red-600 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-700 disabled:opacity-60"
        >
          {pending ? "Please wait..." : "Log in"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-gray-400">
        <span className="h-px flex-1 bg-gray-200" /> OR <span className="h-px flex-1 bg-gray-200" />
      </div>

      <Link
        href="/register"
        className="block w-full rounded-full border-2 border-black py-3 text-center text-sm font-bold transition hover:bg-black hover:text-white"
      >
        Create new account
      </Link>
    </AuthShell>
  );
}