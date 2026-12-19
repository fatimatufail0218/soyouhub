"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import { sendEmail } from "@/lib/email";
import { log } from "@/lib/guard";

export async function setClientStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
  const session = await auth();
  const role = (session?.user as any)?.role;
  if (!["SUPER_ADMIN", "STAFF"].includes(role)) throw new Error("Unauthorized");

  const user = await prisma.user.update({ where: { id: userId }, data: { status } });
  await log((session!.user as any).id, status === "ACTIVE" ? "CLIENT_APPROVED" : "CLIENT_SUSPENDED", user.email);

  if (status === "ACTIVE") {
    await sendEmail(
      user.email,
      "Your SoYouHub account is approved",
      `<p>Hi ${user.name},</p><p>Your account has been approved. You can now log in to your dashboard.</p>`
    );
  }
  revalidatePath("/admin/clients");
  revalidatePath("/admin");
}