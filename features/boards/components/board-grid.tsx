"use client";

import { BoardCard } from "@/features/boards/components/board-card";
import { cn } from "@/lib/utils/cn";

import type { Board } from "@/features/boards/types/board.types";

interface BoardGridProps {
  boards: Board[];
  currentUserId?: string;
  onRename: (board: Board) => void;
  onDelete: (board: Board) => void;
  className?: string;
}

export function BoardGrid({
  boards,
  currentUserId,
  onRename,
  onDelete,
  className,
}: BoardGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6",
        className,
      )}
      role="list"
      aria-label="Your boards"
    >
      {boards.map((board) => (
        <div key={board.id} role="listitem">
          <BoardCard
            board={board}
            currentUserId={currentUserId}
            onRename={onRename}
            onDelete={onDelete}
          />
        </div>
      ))}
    </div>
  );
}
