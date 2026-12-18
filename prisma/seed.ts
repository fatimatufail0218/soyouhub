import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { email: "admin@soyouhub.com" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@soyouhub.com",
      passwordHash: await bcrypt.hash("Admin@12345", 10),
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    },
  });
  console.log("Admin ready: admin@soyouhub.com / Admin@12345");
}

main().finally(() => prisma.$disconnect());