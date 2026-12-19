"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/app/actions/auth";
import PasswordInput from "@/components/PasswordInput";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      <form action={action} className="w-full max-w-sm bg-white rounded-2xl p-8 space-y-4">
        <h1 className="text-3xl font-black uppercase">Register</h1>
        <input name="name" placeholder="Your name" required className="w-full border rounded-lg px-3 py-2" />
        <input name="companyName" placeholder="Company / Brand name" required className="w-full border rounded-lg px-3 py-2" />
        <input name="email" type="email" placeholder="Email" required className="w-full border rounded-lg px-3 py-2" />
        <PasswordInput name="password" placeholder="Password" required minLength={6} />
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state?.success && <p className="text-sm text-green-600">{state.success}</p>}
        <button disabled={pending}
          className="w-full bg-red-600 text-white font-bold rounded-full py-2 disabled:opacity-60">
          {pending ? "Please wait..." : "Register"}
        </button>
        <p className="text-sm text-center">
          Already have an account? <Link href="/login" className="text-red-600 font-semibold">Login</Link>
        </p>
      </form>
    </main>
  );
}