import { auth } from "@/auth";
import SettingsForms from "@/components/SettingsForms";

export default async function SettingsPage() {
  const session = await auth();
  return <SettingsForms name={session?.user?.name ?? ""} email={session?.user?.email ?? ""} />;
}