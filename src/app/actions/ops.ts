"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireStaff, log } from "@/lib/guard";
import { redirect } from "next/navigation";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function createShop(f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  const clientId = s(f, "clientId");
  if (!name || !clientId) return;
  await prisma.shop.create({
    data: { name, clientId, platform: s(f, "platform") as any },
  });
  await log(uid, "SHOP_CREATED", name);
  revalidatePath("/admin/shops");
}

export async function deleteShop(id: string) {
  const uid = await requireStaff();
  const shop = await prisma.shop.delete({ where: { id } });
  await log(uid, "SHOP_DELETED", shop.name);
  revalidatePath("/admin/shops");
}

export async function createHost(f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  const email = s(f, "email").toLowerCase();
  const password = s(f, "password");
  if (!name || !email || password.length < 6) return;
  if (await prisma.user.findUnique({ where: { email } })) return;

  await prisma.host.create({
    data: {
      name,
      email,
      phone: s(f, "phone") || null,
      rate: Number(s(f, "rate")) || 0,
      user: {
        create: {
          name,
          email,
          passwordHash: await bcrypt.hash(password, 10),
          role: "HOST",
          status: "ACTIVE",
        },
      },
    },
  });
  await log(uid, "HOST_CREATED", name);
  revalidatePath("/admin/hosts");
}

export async function deleteHost(id: string) {
  const uid = await requireStaff();
  const host = await prisma.host.delete({ where: { id } });
  if (host.userId) {
    await prisma.user.delete({ where: { id: host.userId } });
  }
  await log(uid, "HOST_DELETED", host.name);
  revalidatePath("/admin/hosts");
}

export async function assignHost(f: FormData) {
  const uid = await requireStaff();
  const shopId = s(f, "shopId");
  const hostId = s(f, "hostId");
  if (!shopId || !hostId) return;
  await prisma.shopHost.upsert({
    where: { shopId_hostId: { shopId, hostId } },
    update: {},
    create: { shopId, hostId },
  });
  const [h, sh] = await Promise.all([
    prisma.host.findUnique({ where: { id: hostId } }),
    prisma.shop.findUnique({ where: { id: shopId } }),
  ]);
  await log(uid, "HOST_ASSIGNED", `${h?.name} -> ${sh?.name}`);
  revalidatePath("/admin/shops");
}

export async function createProduct(f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  const shopId = s(f, "shopId");
  if (!name || !shopId) return;
  await prisma.product.create({
    data: {
      name,
      shopId,
      sku: s(f, "sku") || null,
      price: Number(s(f, "price")) || 0,
    },
  });
  await log(uid, "PRODUCT_CREATED", name);
  revalidatePath("/admin/products");
}

export async function deleteProduct(id: string) {
  const uid = await requireStaff();
  const product = await prisma.product.delete({ where: { id } });
  await log(uid, "PRODUCT_DELETED", product.name);
  revalidatePath("/admin/products");
}

export async function createSession(f: FormData) {
  const uid = await requireStaff();
  const title = s(f, "title");
  const when = s(f, "scheduledAt");
  const shopId = s(f, "shopId");
  if (!title || !when || !shopId) return;
  await prisma.liveSession.create({
    data: {
      title,
      shopId,
      hostId: s(f, "hostId") || null,
      scheduledAt: new Date(when),
    },
  });
  await log(uid, "SESSION_CREATED", title);
  revalidatePath("/admin/sessions");
}

export async function setSessionStatus(id: string, status: string) {
  const uid = await requireStaff();
  const session = await prisma.liveSession.update({
    where: { id },
    data: { status: status as any },
  });
  await log(uid, "SESSION_STATUS", `${session.title} -> ${status}`);
  revalidatePath("/admin/sessions");
}

export async function deleteSession(id: string) {
  const uid = await requireStaff();
  const session = await prisma.liveSession.delete({ where: { id } });
  await log(uid, "SESSION_DELETED", session.title);
  revalidatePath("/admin/sessions");
}

export async function updateClient(id: string, f: FormData) {
  const uid = await requireStaff();
  const companyName = s(f, "companyName");
  if (!companyName) return;
  const share = Math.min(100, Math.max(0, Number(s(f, "revenueShare")) || 0));

  const client = await prisma.client.update({
    where: { id },
    data: { companyName, phone: s(f, "phone") || null, revenueShare: share },
  });
  const name = s(f, "name");
  if (name) await prisma.user.update({ where: { id: client.userId }, data: { name } });

  await log(uid, "CLIENT_UPDATED", `${companyName} (share ${share}%)`);
  revalidatePath("/admin/clients");
  redirect("/admin/clients");
}

export async function updateShop(id: string, f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  const clientId = s(f, "clientId");
  if (!name || !clientId) return;
  await prisma.shop.update({
    where: { id },
    data: { name, clientId, platform: s(f, "platform") as any },
  });
  await log(uid, "SHOP_UPDATED", name);
  revalidatePath("/admin/shops");
  redirect("/admin/shops");
}

export async function updateHost(id: string, f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  if (!name) return;
  const host = await prisma.host.update({
    where: { id },
    data: { name, phone: s(f, "phone") || null, rate: Number(s(f, "rate")) || 0 },
  });
  if (host.userId) await prisma.user.update({ where: { id: host.userId }, data: { name } });
  await log(uid, "HOST_UPDATED", name);
  revalidatePath("/admin/hosts");
  redirect("/admin/hosts");
}

export async function updateProduct(id: string, f: FormData) {
  const uid = await requireStaff();
  const name = s(f, "name");
  const shopId = s(f, "shopId");
  if (!name || !shopId) return;
  await prisma.product.update({
    where: { id },
    data: { name, shopId, sku: s(f, "sku") || null, price: Number(s(f, "price")) || 0 },
  });
  await log(uid, "PRODUCT_UPDATED", name);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function updateSession(id: string, f: FormData) {
  const uid = await requireStaff();
  const title = s(f, "title");
  const when = s(f, "scheduledAt");
  const shopId = s(f, "shopId");
  if (!title || !when || !shopId) return;
  await prisma.liveSession.update({
    where: { id },
    data: { title, shopId, hostId: s(f, "hostId") || null, scheduledAt: new Date(when) },
  });
  await log(uid, "SESSION_UPDATED", title);
  revalidatePath("/admin/sessions");
  redirect("/admin/sessions");
}