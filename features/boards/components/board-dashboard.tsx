"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { BoardGrid } from "@/features/boards/components/board-grid";
import { BoardsEmptyState } from "@/features/boards/components/boards-empty-state";
import { BoardsErrorState } from "@/features/boards/components/boards-error-state";
import { BoardsSkeleton } from "@/features/boards/components/boards-skeleton";
import { CreateBoardDialog } from "@/features/boards/components/create-board-dialog";
import { DashboardHeader } from "@/features/boards/components/dashboard-header";
import { DeleteBoardDialog } from "@/features/boards/components/delete-board-dialog";
import { RenameBoardDialog } from "@/features/boards/components/rename-board-dialog";
import {
  useBoardActions,
  useBoards,
} from "@/features/boards/stores/board-store.selectors";
import { useBoardStore } from "@/features/boards/stores/board-store";
import { notifyError, notifySuccess } from "@/lib/notify";

import type { Board } from "@/features/boards/types/board.types";
import type { CreateBoardInput } from "@/features/boards/types/board.types";

interface BoardDashboardProps {
  initialBoards: Board[];
  initialError?: string | null;
  userEmail?: string | null;
}

export function BoardDashboard({
  initialBoards,
  initialError = null,
  userEmail,
}: BoardDashboardProps) {
  const { user } = useAuth();
  const boards = useBoards();
  const { hydrateBoards, fetchBoards, createBoard, updateBoard, deleteBoard } =
    useBoardActions();

  const listRequest = useBoardStore((state) => state.listRequest);
  const isLoading = listRequest.status === "loading";
  const isSaving = listRequest.status === "saving";
  const clientError = listRequest.status === "error" ? listRequest.error : null;
  const displayError = clientError ?? initialError;

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [renameBoard, setRenameBoard] = useState<Board | null>(null);
  const [deleteBoardTarget, setDeleteBoardTarget] = useState<Board | null>(null);

  useEffect(() => {
    hydrateBoards(initialBoards);
  }, [initialBoards, hydrateBoards]);

  const handleCreate = useCallback(
    async (input: CreateBoardInput) => {
      const board = await createBoard(input);

      if (board) {
        notifySuccess("Board created", { description: board.title });
        return true;
      }

      const { listRequest } = useBoardStore.getState();
      if (listRequest.status === "error") {
        notifyError("Could not create board", {
          description: listRequest.error ?? undefined,
        });
      }

      return false;
    },
    [createBoard],
  );

  const handleRename = useCallback(
    async (boardId: string, title: string) => {
      const board = await updateBoard(boardId, { title });

      if (board) {
        notifySuccess("Board renamed");
        return true;
      }

      const { detailRequest } = useBoardStore.getState();
      if (detailRequest.status === "error") {
        notifyError("Could not rename board", {
          description: detailRequest.error ?? undefined,
        });
      }

      return false;
    },
    [updateBoard],
  );

  const handleDelete = useCallback(
    async (boardId: string) => {
      const success = await deleteBoard(boardId);

      if (success) {
        notifySuccess("Board deleted");
        return true;
      }

      const { listRequest } = useBoardStore.getState();
      if (listRequest.status === "error") {
        notifyError("Could not delete board", {
          description: listRequest.error ?? undefined,
        });
      }

      return false;
    },
    [deleteBoard],
  );

  const handleRetry = useCallback(() => {
    void fetchBoards();
  }, [fetchBoards]);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <DashboardHeader
        userEmail={userEmail}
        onCreateBoard={() => setIsCreateOpen(true)}
        isCreating={isSaving && isCreateOpen}
      />

      <section className="flex-1 px-4 py-6 sm:px-8">
        {isLoading ? (
          <BoardsSkeleton />
        ) : displayError ? (
          <BoardsErrorState message={displayError} onRetry={handleRetry} />
        ) : boards.length === 0 ? (
          <BoardsEmptyState onCreateBoard={() => setIsCreateOpen(true)} />
        ) : (
          <BoardGrid
            boards={boards}
            currentUserId={user?.id}
            onRename={setRenameBoard}
            onDelete={setDeleteBoardTarget}
          />
        )}
      </section>

      <CreateBoardDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreate}
        isSubmitting={isSaving}
      />

      <RenameBoardDialog
        board={renameBoard}
        open={renameBoard !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRenameBoard(null);
          }
        }}
        onSubmit={handleRename}
        isSubmitting={isSaving}
      />

      <DeleteBoardDialog
        board={deleteBoardTarget}
        open={deleteBoardTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteBoardTarget(null);
          }
        }}
        onConfirm={handleDelete}
        isDeleting={isSaving}
      />
    </div>
  );
}
