"use client";

import { LayoutDashboard, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

import { AtomBadge, AtomButton } from "@/components/atoms";
import { boardDetailPath } from "@/constants/routes";
import { cn } from "@/lib/utils/cn";

import type { Board } from "@/features/boards/types/board.types";

interface BoardCardProps {
  board: Board;
  currentUserId?: string;
  onRename: (board: Board) => void;
  onDelete: (board: Board) => void;
  className?: string;
}

function formatUpdatedAt(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function BoardCard({
  board,
  currentUserId,
  onRename,
  onDelete,
  className,
}: BoardCardProps) {
  const isOwner = !currentUserId || board.userId === currentUserId;

  return (
    <article
      className={cn(
        "group relative flex flex-col rounded-xl border bg-card p-5 shadow-sm",
        "transition-shadow hover:shadow-md",
        className,
      )}
    >
      <Link
        href={boardDetailPath(board.id)}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`Open board ${board.title}`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <LayoutDashboard
              className="size-5 text-primary"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate font-semibold text-card-foreground">
                {board.title}
              </h3>
              {!isOwner ? (
                <AtomBadge variant="secondary" size="sm">
                  Shared
                </AtomBadge>
              ) : null}
            </div>
            {board.description ? (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {board.description}
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground/70">
                No description
              </p>
            )}
          </div>
        </div>

        {isOwner ? (
          <div className="flex shrink-0 gap-1 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <AtomButton
              type="button"
              variant="ghost"
              size="icon"
              className="relative z-20 size-8"
              onClick={(event) => {
                event.preventDefault();
                onRename(board);
              }}
              aria-label={`Rename ${board.title}`}
            >
              <Pencil className="size-4" />
            </AtomButton>
            <AtomButton
              type="button"
              variant="ghost"
              size="icon"
              className="relative z-20 size-8 text-destructive hover:text-destructive"
              onClick={(event) => {
                event.preventDefault();
                onDelete(board);
              }}
              aria-label={`Delete ${board.title}`}
            >
              <Trash2 className="size-4" />
            </AtomButton>
          </div>
        ) : null}
      </div>

      <p className="relative z-10 mt-5 text-xs text-muted-foreground">
        Updated {formatUpdatedAt(board.updatedAt)}
      </p>
    </article>
  );
}
