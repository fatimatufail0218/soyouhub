"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { sendEmail } from "@/lib/email";

const registerSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  companyName: z.string().min(2, "Please enter your company name"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function registerAction(_prev: any, formData: FormData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { name, companyName, email, password } = parsed.data;
  const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (exists) return { error: "This email is already registered" };

  await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
      role: "CLIENT",
      status: "PENDING",
      client: { create: { companyName } },
    },
  });


  await sendEmail(
  email,
  "Welcome to SoYouHub",
  `<p>Hi ${name},</p><p>Thanks for registering. Your account is waiting for admin approval. We will email you once it is approved.</p>`
);

  return { success: "Registration successful. You can log in once an admin approves your account." };
}

export async function loginAction(_prev: any, formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: "Invalid email or password, or your account is not approved yet" };
    }
    throw e;
  }
}