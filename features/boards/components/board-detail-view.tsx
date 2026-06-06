"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ErrorBoundary, KanbanBoardSkeleton } from "@/components/feedback";
import { ROUTES } from "@/constants/routes";
import { BoardDetailError } from "@/features/boards/components/board-detail-error";
import { BoardDetailHeader } from "@/features/boards/components/board-detail-header";
import {
  useBoardActions,
  useBoardColumns,
} from "@/features/boards/stores/board-store.selectors";
import { useBoardStore } from "@/features/boards/stores/board-store";
import { BoardTaskManager } from "@/features/tasks/components/board-task-manager";

import type { Board } from "@/features/boards/types/board.types";
import type { Column } from "@/features/columns/types/column.types";
import type { Task } from "@/features/tasks/types/task.types";

interface BoardDetailViewProps {
  boardId: string;
  initialBoard: Board;
  initialColumns: Column[];
  initialTasks: Task[];
  initialError?: string | null;
}

export function BoardDetailView({
  boardId,
  initialBoard,
  initialColumns,
  initialTasks,
  initialError = null,
}: BoardDetailViewProps) {
  const router = useRouter();
  const columns = useBoardColumns();
  const { hydrateBoards, setActiveBoardId, fetchBoard } = useBoardActions();

  const detailRequest = useBoardStore((state) => state.detailRequest);
  const board = useBoardStore(
    (state) => state.boards.find((item) => item.id === boardId) ?? initialBoard,
  );

  const [error, setError] = useState(initialError);
  const isLoading = detailRequest.status === "loading";

  useEffect(() => {
    hydrateBoards([initialBoard]);
    setActiveBoardId(boardId);
    useBoardStore.setState({ columns: initialColumns });
  }, [
    boardId,
    initialBoard,
    initialColumns,
    hydrateBoards,
    setActiveBoardId,
  ]);

  if (error) {
    return (
      <BoardDetailError
        message={error}
        onRetry={() => {
          setError(null);
          void fetchBoard(boardId);
        }}
      />
    );
  }

  if (!board) {
    router.replace(ROUTES.boards);
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <BoardDetailHeader board={board} className="shrink-0" />

      {isLoading ? (
        <KanbanBoardSkeleton className="min-h-0 flex-1 overflow-hidden" />
      ) : (
        <ErrorBoundary>
          <BoardTaskManager
            boardId={boardId}
            columns={columns}
            initialTasks={initialTasks}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          />
        </ErrorBoundary>
      )}
    </div>
  );
}
