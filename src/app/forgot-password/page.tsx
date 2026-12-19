"use client";

import { useActionState } from "react";
import Link from "next/link";
import { forgotAction } from "@/app/actions/password";

export default function ForgotPage() {
  const [state, action, pending] = useActionState(forgotAction, undefined);

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      <form action={action} className="w-full max-w-sm bg-white rounded-2xl p-8 space-y-4">
        <h1 className="text-3xl font-black uppercase">Forgot password</h1>
        <p className="text-sm text-gray-500">Enter your email and we will send you a reset link.</p>
        <input name="email" type="email" placeholder="Email" required
          className="w-full border rounded-lg px-3 py-2" />
        {state?.success && <p className="text-sm text-green-600">{state.success}</p>}
        <button disabled={pending}
          className="w-full bg-red-600 text-white font-bold rounded-full py-2 disabled:opacity-60">
          {pending ? "Please wait..." : "Send reset link"}
        </button>
        <p className="text-sm text-center">
          <Link href="/login" className="text-red-600 font-semibold">Back to login</Link>
        </p>
      </form>
    </main>
  );
}