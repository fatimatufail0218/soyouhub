"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { revalidatePath } from "next/cache";

const hash = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const pwSchema = z.string().min(6, "Password must be at least 6 characters");

export async function forgotAction(_prev: any, f: FormData) {
  const email = String(f.get("email") ?? "").trim().toLowerCase();
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (user && user.status === "ACTIVE") {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hash(token),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });
    const link = `${process.env.APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    await sendEmail(
      user.email,
      "Reset your SoYouHub password",
      `<p>Hi ${user.name},</p><p>Click the link below to reset your password. It expires in 1 hour.</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`
    );
  }
  // Same message always, so nobody can find out which emails exist
  return { success: "If this email is registered, a reset link has been sent." };
}

export async function resetAction(_prev: any, f: FormData) {
  const token = String(f.get("token") ?? "");
  const password = String(f.get("password") ?? "");
  const confirm = String(f.get("confirm") ?? "");

  const pw = pwSchema.safeParse(password);
  if (!pw.success) return { error: pw.error.issues[0].message };
  if (password !== confirm) return { error: "Passwords do not match" };

  const rec = await prisma.passwordReset.findUnique({ where: { tokenHash: hash(token) } });
  if (!rec || rec.expiresAt < new Date()) {
    return { error: "This reset link is invalid or has expired. Please request a new one." };
  }

  await prisma.user.update({
    where: { id: rec.userId },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  await prisma.passwordReset.deleteMany({ where: { userId: rec.userId } });
  return { success: "Password updated. You can now log in." };
}

export async function changePasswordAction(_prev: any, f: FormData) {
  const session = await auth();
  const id = (session?.user as any)?.id;
  if (!id) return { error: "Not logged in" };

  const current = String(f.get("current") ?? "");
  const password = String(f.get("password") ?? "");
  const confirm = String(f.get("confirm") ?? "");

  const pw = pwSchema.safeParse(password);
  if (!pw.success) return { error: pw.error.issues[0].message };
  if (password !== confirm) return { error: "Passwords do not match" };

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
    return { error: "Current password is incorrect" };
  }

  await prisma.user.update({
    where: { id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  return { success: "Password changed successfully." };
}

export async function updateProfileAction(_prev: any, f: FormData) {
  const session = await auth();
  const id = (session?.user as any)?.id;
  if (!id) return { error: "Not logged in" };

  const name = String(f.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Please enter your name" };

  await prisma.user.update({ where: { id }, data: { name } });
  await prisma.host.updateMany({ where: { userId: id }, data: { name } });
  revalidatePath("/", "layout");
  return { success: "Profile updated." };
}

export async function updateAvatarAction(image: string | null) {
  const session = await auth();
  const id = (session?.user as any)?.id;
  if (!id) return { error: "Not logged in" };

  if (image && (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > 400000)) {
    return { error: "Invalid or too large image" };
  }

  await prisma.user.update({ where: { id }, data: { image } });
  revalidatePath("/", "layout");
  return { success: image ? "Photo updated." : "Photo removed." };
}