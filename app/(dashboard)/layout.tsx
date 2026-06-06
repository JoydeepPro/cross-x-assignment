import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { getServerUser } from "@/features/auth/services/auth.server";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getServerUser();

  if (!user) {
    redirect(ROUTES.login);
  }

  return (
    <div className="flex min-h-dvh flex-1 flex-col">{children}</div>
  );
}
