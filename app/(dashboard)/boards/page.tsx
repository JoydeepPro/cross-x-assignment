import { BoardDashboard } from "@/features/boards";
import { getServerBoards } from "@/features/boards/services/board.server";
import { getServerUser } from "@/features/auth/services/auth.server";

export default async function BoardsPage() {
  const user = await getServerUser();
  let initialBoards: Awaited<ReturnType<typeof getServerBoards>> = [];
  let initialError: string | null = null;

  try {
    initialBoards = await getServerBoards();
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Failed to load boards.";
  }

  return (
    <BoardDashboard
      initialBoards={initialBoards}
      initialError={initialError}
      userEmail={user?.email}
    />
  );
}
