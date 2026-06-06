"use client";

import { TaskCard } from "@/components/molecules/task-card";
import { mapTaskToPreview } from "@/features/boards/utils/board-view.mapper";
import { cn } from "@/lib/utils/cn";

import type { Task } from "@/features/tasks/types/task.types";

interface TaskListProps {
  tasks: Task[];
  onTaskSelect?: (taskId: string) => void;
  emptyMessage?: string;
  className?: string;
}

export function TaskList({
  tasks,
  onTaskSelect,
  emptyMessage = "No tasks yet",
  className,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <p className={cn("py-4 text-center text-xs text-muted-foreground", className)}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)} role="list">
      {tasks.map((task) => (
        <div key={task.id} role="listitem">
          <TaskCard
            task={mapTaskToPreview(task)}
            onSelect={onTaskSelect}
          />
        </div>
      ))}
    </div>
  );
}
