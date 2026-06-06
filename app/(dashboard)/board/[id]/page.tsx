import { notFound } from "next/navigation";

import { BoardDetailView } from "@/features/boards/components/board-detail-view";
import { getServerBoardDetail } from "@/features/boards/services/board-detail.server";

interface BoardDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BoardDetailPage({ params }: BoardDetailPageProps) {
  const { id } = await params;
  let initialError: string | null = null;
  let detail: Awaited<ReturnType<typeof getServerBoardDetail>> = null;

  try {
    detail = await getServerBoardDetail(id);
  } catch (error) {
    initialError =
      error instanceof Error ? error.message : "Failed to load board.";
  }

  if (!initialError && !detail) {
    notFound();
  }

  if (initialError || !detail) {
    return (
      <BoardDetailView
        boardId={id}
        initialBoard={{
          id,
          userId: "",
          title: "Board",
          description: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }}
        initialColumns={[]}
        initialTasks={[]}
        initialError={initialError}
      />
    );
  }

  return (
    <BoardDetailView
      boardId={id}
      initialBoard={detail.board}
      initialColumns={detail.columns}
      initialTasks={detail.tasks}
    />
  );
}
