"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import PasswordInput from "@/components/PasswordInput";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      <form action={action} className="w-full max-w-sm bg-white rounded-2xl p-8 space-y-4">
        <h1 className="text-3xl font-black uppercase">Login</h1>
        <input name="email" type="email" placeholder="Email" required
          className="w-full border rounded-lg px-3 py-2" />
        <PasswordInput name="password" placeholder="Password" required />
        <div className="text-right">
           <Link href="/forgot-password" className="text-xs text-red-600 font-semibold">Forgot password?</Link>
        </div>
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button disabled={pending}
          className="w-full bg-red-600 text-white font-bold rounded-full py-2 disabled:opacity-60">
          {pending ? "Please wait..." : "Login"}
        </button>
        <p className="text-sm text-center">
          Don't have an account? <Link href="/register" className="text-red-600 font-semibold">Register</Link>
        </p>
      </form>
    </main>
  );
}