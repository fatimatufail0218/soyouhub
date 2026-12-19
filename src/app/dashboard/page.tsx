import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardRedirect() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const role = (session.user as any).role;
  redirect(role === "CLIENT" ? "/client" : role === "HOST" ? "/host" : "/admin");
}