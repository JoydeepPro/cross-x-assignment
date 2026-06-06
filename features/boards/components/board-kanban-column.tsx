"use client";

import { FilePlus } from "lucide-react";

import { AtomButton } from "@/components/atoms";
import { TaskCard } from "@/components/molecules/task-card";
import { BoardAddTaskForm } from "@/features/boards/components/board-add-task-form";
import {
  KANBAN_COLUMN_TASKS,
  KANBAN_COLUMN_WIDTH,
} from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

import type { ColumnPreview } from "@/components/types/design-system.types";

interface BoardKanbanColumnProps {
  column: ColumnPreview;
  onTaskSelect?: (taskId: string) => void;
  onAddTask: (title: string) => Promise<boolean>;
  onOpenCreateModal?: (columnId: string) => void;
  isAddingDisabled?: boolean;
  className?: string;
}

export function BoardKanbanColumn({
  column,
  onTaskSelect,
  onAddTask,
  onOpenCreateModal,
  isAddingDisabled = false,
  className,
}: BoardKanbanColumnProps) {
  const tasks = column.tasks ?? [];

  return (
    <section
      className={cn(
        "flex h-full max-h-full min-h-0 flex-col rounded-xl bg-kanban-column",
        KANBAN_COLUMN_WIDTH,
        className,
      )}
      aria-label={`${column.title} column`}
    >
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 py-3">
        <h2 className="truncate text-sm font-semibold text-kanban-column-foreground">
          {column.title}
        </h2>
        <div className="flex items-center gap-1">
          {onOpenCreateModal ? (
            <AtomButton
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => onOpenCreateModal(column.id)}
              aria-label={`Create task in ${column.title}`}
              disabled={isAddingDisabled}
            >
              <FilePlus className="size-4" />
            </AtomButton>
          ) : null}
          <span
            className="rounded-md bg-background/60 px-2 py-0.5 text-xs text-muted-foreground"
            aria-label={`${tasks.length} tasks`}
          >
            {tasks.length}
          </span>
        </div>
      </header>

      <div
        className={cn(KANBAN_COLUMN_TASKS, "kanban-scrollbar min-h-32")}
        role="list"
        aria-label={`Tasks in ${column.title}`}
      >
        {tasks.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            No tasks yet
          </p>
        ) : (
          tasks.map((task) => (
            <div key={task.id} role="listitem">
              <TaskCard task={task} onSelect={onTaskSelect} />
            </div>
          ))
        )}
      </div>

      <div className="shrink-0">
        <BoardAddTaskForm
          columnTitle={column.title}
          onAddTask={onAddTask}
          disabled={isAddingDisabled}
        />
      </div>
    </section>
  );
}
