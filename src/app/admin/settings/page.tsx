import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import SettingsForms from "@/components/SettingsForms";

export default async function SettingsPage() {
  const session = await auth();
  const id = (session?.user as any)?.id;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { name: true, email: true, image: true },
  });
  return <SettingsForms name={user?.name ?? ""} email={user?.email ?? ""} image={user?.image} />;
}