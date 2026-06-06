"use client";

import { BoardAddTaskForm } from "@/features/boards/components/board-add-task-form";
import { cn } from "@/lib/utils/cn";

interface TaskQuickAddProps {
  columnTitle: string;
  onAdd: (title: string) => Promise<boolean>;
  disabled?: boolean;
  className?: string;
}

export function TaskQuickAdd({
  columnTitle,
  onAdd,
  disabled = false,
  className,
}: TaskQuickAddProps) {
  return (
    <BoardAddTaskForm
      columnTitle={columnTitle}
      onAddTask={onAdd}
      disabled={disabled}
      className={cn(className)}
    />
  );
}
