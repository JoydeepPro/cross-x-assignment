"use client";

import {
  DndContext,
  DragOverlay,
  closestCorners,
} from "@dnd-kit/core";

import { SortableKanbanColumn } from "@/features/drag-and-drop/components/sortable-kanban-column";
import { useKanbanDragAndDrop } from "@/features/drag-and-drop/hooks/use-kanban-dnd";
import { TaskCard } from "@/components/molecules/task-card";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import {
  KANBAN_COLUMN_WIDTH,
  KANBAN_SCROLL_AREA,
} from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

import type { ColumnPreview, TaskPreview } from "@/components/types/design-system.types";

interface KanbanDndBoardProps {
  columns: ColumnPreview[];
  onTaskSelect?: (taskId: string) => void;
  onAddTask: (columnId: string, title: string) => Promise<boolean>;
  onOpenCreateModal?: (columnId: string) => void;
  isDisabled?: boolean;
  className?: string;
}

export function KanbanDndBoard({
  columns,
  onTaskSelect,
  onAddTask,
  onOpenCreateModal,
  isDisabled = false,
  className,
}: KanbanDndBoardProps) {
  const taskIdsByColumn = useTaskStore((state) => state.taskIdsByColumn);
  const {
    sensors,
    activeTaskId,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  } = useKanbanDragAndDrop();

  const activeTask = activeTaskId
    ? columns
        .flatMap((column) => column.tasks ?? [])
        .find((task) => task.id === activeTaskId)
    : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          className={cn(KANBAN_SCROLL_AREA, "kanban-scrollbar", className)}
          role="region"
          aria-label="Kanban board"
        >
          {columns.map((column) => (
            <SortableKanbanColumn
              key={column.id}
              column={column}
              taskIds={taskIdsByColumn[column.id] ?? []}
              onTaskSelect={onTaskSelect}
              onAddTask={(title) => onAddTask(column.id, title)}
              onOpenCreateModal={onOpenCreateModal}
              isDisabled={isDisabled}
            />
          ))}
        </div>
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className={cn(KANBAN_COLUMN_WIDTH, "opacity-95")}>
            <TaskCard task={activeTask as TaskPreview} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
