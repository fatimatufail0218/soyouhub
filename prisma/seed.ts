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

  const existing = await prisma.user.findUnique({
    where: { email: "demo@brand.com" },
  });

  if (!existing) {
    const clientUser = await prisma.user.create({
      data: {
        name: "Demo Brand",
        email: "demo@brand.com",
        passwordHash: await bcrypt.hash("Demo@12345", 10),
        role: "CLIENT",
        status: "ACTIVE",
        client: { create: { companyName: "Demo Brand Co", revenueShare: 20 } },
      },
      include: { client: true },
    });

    

    const shop = await prisma.shop.create({
      data: {
        name: "Demo TikTok Shop",
        platform: "TIKTOK",
        clientId: clientUser.client!.id,
      },
    });

   

    await prisma.product.createMany({
      data: [
        { shopId: shop.id, name: "Lip Gloss", sku: "LG-01", price: 12.5 },
        { shopId: shop.id, name: "Face Serum", sku: "FS-02", price: 29 },
      ],
    });

    await prisma.liveSession.create({
      data: {
        shopId: shop.id,
        
        title: "Winter Launch Live",
        scheduledAt: new Date(Date.now() + 86400000),
      },
    });

    console.log("Demo data ready: demo@brand.com / Demo@12345");
  } else {
    console.log("Demo data already exists");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());