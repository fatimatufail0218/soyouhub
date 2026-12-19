import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function requireStaff() {
  const session = await auth();
  const user = session?.user as any;
  if (!user || !["SUPER_ADMIN", "STAFF"].includes(user.role)) throw new Error("Unauthorized");
  return user.id as string;
}

export async function log(userId: string, action: string, details?: string) {
  await prisma.auditLog.create({ data: { userId, action, details } });
}