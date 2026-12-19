import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function currentHost() {
  const session = await auth();
  const id = (session?.user as any)?.id;
  return prisma.host.findUnique({ where: { userId: id } });
}