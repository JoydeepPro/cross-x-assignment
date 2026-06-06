"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { FilePlus } from "lucide-react";

import { AtomButton } from "@/components/atoms";
import { BoardAddTaskForm } from "@/features/boards/components/board-add-task-form";
import { SortableTaskItem } from "@/features/drag-and-drop/components/sortable-task-item";
import { getColumnDroppableId } from "@/features/drag-and-drop/utils/kanban-order";
import {
  KANBAN_COLUMN_TASKS,
  KANBAN_COLUMN_WIDTH,
} from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

import type { ColumnPreview } from "@/components/types/design-system.types";

interface SortableKanbanColumnProps {
  column: ColumnPreview;
  taskIds: string[];
  onTaskSelect?: (taskId: string) => void;
  onAddTask: (title: string) => Promise<boolean>;
  onOpenCreateModal?: (columnId: string) => void;
  isDisabled?: boolean;
  className?: string;
}

export function SortableKanbanColumn({
  column,
  taskIds,
  onTaskSelect,
  onAddTask,
  onOpenCreateModal,
  isDisabled = false,
  className,
}: SortableKanbanColumnProps) {
  const tasks = column.tasks ?? [];
  const taskMap = Object.fromEntries(tasks.map((task) => [task.id, task]));
  const orderedTasks = taskIds
    .map((id) => taskMap[id])
    .filter((task): task is NonNullable<typeof task> => task !== undefined);

  const { setNodeRef, isOver } = useDroppable({
    id: getColumnDroppableId(column.id),
    data: { type: "column", columnId: column.id },
  });

  return (
    <section
      className={cn(
        "flex h-full max-h-full min-h-0 flex-col rounded-xl bg-kanban-column",
        KANBAN_COLUMN_WIDTH,
        isOver && "ring-2 ring-ring/50",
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
              disabled={isDisabled}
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

      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(KANBAN_COLUMN_TASKS, "kanban-scrollbar min-h-32")}
          role="list"
          aria-label={`Tasks in ${column.title}`}
        >
          {orderedTasks.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No tasks yet
            </p>
          ) : (
            orderedTasks.map((task) => (
              <SortableTaskItem
                key={task.id}
                task={task}
                columnId={column.id}
                onSelect={onTaskSelect}
                disabled={isDisabled}
              />
            ))
          )}
        </div>
      </SortableContext>

      <div className="shrink-0">
        <BoardAddTaskForm
          columnTitle={column.title}
          onAddTask={onAddTask}
          disabled={isDisabled}
        />
      </div>
    </section>
  );
}
