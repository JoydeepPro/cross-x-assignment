import { redirect } from "next/navigation";

import { boardDetailPath } from "@/constants/routes";

interface LegacyBoardPageProps {
  params: Promise<{ boardId: string }>;
}

export default async function LegacyBoardPage({ params }: LegacyBoardPageProps) {
  const { boardId } = await params;
  redirect(boardDetailPath(boardId));
}
