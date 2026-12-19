"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/app/actions/password";
import PasswordInput from "@/components/PasswordInput";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

export default function SettingsForms({ name, email }: { name: string; email: string }) {
  const [p, profileAction, pPending] = useActionState(updateProfileAction, undefined);
  const [c, pwAction, cPending] = useActionState(changePasswordAction, undefined);

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Settings</h1>

      <form action={profileAction} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="font-bold">Profile</h2>
        <div><label className={lbl}>Name</label>
          <input name="name" defaultValue={name} required className={inp} /></div>
        <div><label className={lbl}>Email (cannot be changed)</label>
          <input value={email} disabled className={`${inp} bg-gray-100`} /></div>
        {p?.error && <p className="text-sm text-red-600">{p.error}</p>}
        {p?.success && <p className="text-sm text-green-600">{p.success}</p>}
        <button disabled={pPending}
          className="rounded-full bg-red-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
          {pPending ? "Saving..." : "Save profile"}
        </button>
      </form>

      <form action={pwAction} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="font-bold">Change password</h2>
        <PasswordInput name="current" placeholder="Current password" required className="text-sm" />
        <PasswordInput name="password" placeholder="New password" required minLength={6} className="text-sm" />
        <PasswordInput name="confirm" placeholder="Confirm new password" required minLength={6} className="text-sm" />
        {c?.error && <p className="text-sm text-red-600">{c.error}</p>}
        {c?.success && <p className="text-sm text-green-600">{c.success}</p>}
        <button disabled={cPending}
          className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
          {cPending ? "Saving..." : "Change password"}
        </button>
      </form>
    </div>
  );
}