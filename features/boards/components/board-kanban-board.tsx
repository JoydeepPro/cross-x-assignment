"use client";

import { BoardKanbanColumn } from "@/features/boards/components/board-kanban-column";
import { KANBAN_SCROLL_AREA } from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

import type { ColumnPreview } from "@/components/types/design-system.types";

interface BoardKanbanBoardProps {
  columns: ColumnPreview[];
  onTaskSelect?: (taskId: string) => void;
  onAddTask: (columnId: string, title: string) => Promise<boolean>;
  onOpenCreateModal?: (columnId: string) => void;
  isAddingDisabled?: boolean;
  className?: string;
}

export function BoardKanbanBoard({
  columns,
  onTaskSelect,
  onAddTask,
  onOpenCreateModal,
  isAddingDisabled = false,
  className,
}: BoardKanbanBoardProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        className={cn(KANBAN_SCROLL_AREA, "kanban-scrollbar", className)}
        role="region"
        aria-label="Kanban board"
      >
        {columns.map((column) => (
          <BoardKanbanColumn
            key={column.id}
            column={column}
            onTaskSelect={onTaskSelect}
            onAddTask={(title) => onAddTask(column.id, title)}
            onOpenCreateModal={onOpenCreateModal}
            isAddingDisabled={isAddingDisabled}
          />
        ))}
      </div>
    </div>
  );
}
