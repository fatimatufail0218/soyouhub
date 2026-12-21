"use client";

import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { changePasswordAction, updateProfileAction, updateAvatarAction } from "@/app/actions/password";
import PasswordInput from "@/components/PasswordInput";
import Avatar from "@/components/Avatar";

const inp = "w-full rounded-lg border px-3 py-2 text-sm";
const lbl = "block text-xs font-semibold uppercase text-gray-500 mb-1";

function resizeToDataUrl(file: File, size = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      canvas.getContext("2d")!.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function SettingsForms({
  name, email, image,
}: { name: string; email: string; image?: string | null }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoMsg, setPhotoMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);
  const [p, profileAction, pPending] = useActionState(updateProfileAction, undefined);
  const [c, pwAction, cPending] = useActionState(changePasswordAction, undefined);

  async function save(dataUrl: string | null) {
    setBusy(true);
    const res: any = await updateAvatarAction(dataUrl);
    setPhotoMsg({ ok: res.success, err: res.error });
    setBusy(false);
    router.refresh();
  }

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await save(await resizeToDataUrl(file));
    } catch {
      setPhotoMsg({ err: "Could not read this image" });
    }
    e.target.value = "";
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-black uppercase">Account settings</h1>

      <div className="flex items-center gap-5 rounded-2xl bg-white p-6 shadow-sm">
        <Avatar name={name} image={image} size={72} />
        <div className="space-y-2">
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}
              className="rounded-full bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
              {busy ? "Saving..." : "Change photo"}
            </button>
            {image && (
              <button type="button" disabled={busy} onClick={() => save(null)}
                className="rounded-full border px-4 py-2 text-sm font-bold">
                Remove
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={onPick} />
          {photoMsg.err && <p className="text-sm text-red-600">{photoMsg.err}</p>}
          {photoMsg.ok && <p className="text-sm text-green-600">{photoMsg.ok}</p>}
        </div>
      </div>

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