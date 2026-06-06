import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { getServerUser } from "@/features/auth/services/auth.server";

export default async function HomePage() {
  const user = await getServerUser();

  if (user) {
    redirect(ROUTES.boards);
  }

  redirect(ROUTES.login);
}
