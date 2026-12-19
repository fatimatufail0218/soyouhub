import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function currentClient() {
  const session = await auth();
  const id = (session?.user as any)?.id;
  return prisma.client.findUnique({ where: { userId: id } });
}