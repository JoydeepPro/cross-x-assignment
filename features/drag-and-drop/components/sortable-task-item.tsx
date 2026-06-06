"use client";

import { TaskCard } from "@/components/molecules/task-card";
import { useSortableTask } from "@/features/drag-and-drop/hooks/use-sortable-task";
import { cn } from "@/lib/utils/cn";

import type { TaskPreview } from "@/components/types/design-system.types";

interface SortableTaskItemProps {
  task: TaskPreview;
  columnId: string;
  onSelect?: (taskId: string) => void;
  disabled?: boolean;
}

export function SortableTaskItem({
  task,
  columnId,
  onSelect,
  disabled = false,
}: SortableTaskItemProps) {
  const { setNodeRef, style, attributes, listeners, isDragging } =
    useSortableTask({
      taskId: task.id,
      columnId,
      disabled,
    });

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("touch-none", isDragging && "z-10")}
      {...attributes}
      {...listeners}
    >
      <TaskCard
        task={task}
        onSelect={onSelect}
        isDragging={isDragging}
      />
    </div>
  );
}
