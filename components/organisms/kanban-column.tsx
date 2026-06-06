import { Plus } from "lucide-react";

import { AtomButton } from "@/components/atoms/button";
import { AtomInput } from "@/components/atoms/input";
import { InlineEmptyHint } from "@/components/molecules/inline-empty-hint";
import { TaskCard } from "@/components/molecules/task-card";
import {
  KANBAN_COLUMN_TASKS,
  KANBAN_COLUMN_WIDTH,
} from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

import type { ColumnPreview } from "@/components/types/design-system.types";

export interface KanbanColumnProps {
  column: ColumnPreview;
  onTaskSelect?: (taskId: string) => void;
  onAddTask?: (columnId: string) => void;
  draggingTaskId?: string | null;
  className?: string;
}

export function KanbanColumn({
  column,
  onTaskSelect,
  onAddTask,
  draggingTaskId,
  className,
}: KanbanColumnProps) {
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
        <span
          className="rounded-md bg-background/60 px-2 py-0.5 text-xs text-muted-foreground"
          aria-label={`${tasks.length} tasks`}
        >
          {tasks.length}
        </span>
      </header>

      <div
        className={cn(KANBAN_COLUMN_TASKS, "kanban-scrollbar")}
        role="list"
        aria-label={`Tasks in ${column.title}`}
      >
        {tasks.length === 0 ? (
          <InlineEmptyHint message="No tasks yet. Add one below." />
        ) : (
          tasks.map((task) => (
            <div key={task.id} role="listitem">
              <TaskCard
                task={task}
                onSelect={onTaskSelect}
                isDragging={draggingTaskId === task.id}
              />
            </div>
          ))
        )}
      </div>

      <footer className="shrink-0 border-t border-border/50 p-3">
        <AtomInput
          placeholder="Add a task…"
          aria-label={`Add task to ${column.title}`}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              onAddTask?.(column.id);
            }
          }}
        />
        <AtomButton
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 w-full justify-start"
          onClick={() => onAddTask?.(column.id)}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add task
        </AtomButton>
      </footer>
    </section>
  );
}
