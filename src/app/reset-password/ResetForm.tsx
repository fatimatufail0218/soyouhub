"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetAction } from "@/app/actions/password";
import PasswordInput from "@/components/PasswordInput";

export default function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetAction, undefined);

  return (
    <form action={action} className="w-full max-w-sm bg-white rounded-2xl p-8 space-y-4">
      <h1 className="text-3xl font-black uppercase">New password</h1>
      <input type="hidden" name="token" value={token} />
      <PasswordInput name="password" placeholder="New password" required minLength={6} />
      <PasswordInput name="confirm" placeholder="Confirm new password" required minLength={6} />
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">{state.success}</p>}
      <button disabled={pending}
        className="w-full bg-red-600 text-white font-bold rounded-full py-2 disabled:opacity-60">
        {pending ? "Please wait..." : "Update password"}
      </button>
      <p className="text-sm text-center">
        <Link href="/login" className="text-red-600 font-semibold">Go to login</Link>
      </p>
    </form>
  );
}