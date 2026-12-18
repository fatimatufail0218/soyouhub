"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function setClientStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
  const session = await auth();
  const role = (session?.user as any)?.role;
  if (!["SUPER_ADMIN", "STAFF"].includes(role)) throw new Error("Unauthorized");

  await prisma.user.update({ where: { id: userId }, data: { status } });
  revalidatePath("/admin/clients");
  revalidatePath("/admin");
}