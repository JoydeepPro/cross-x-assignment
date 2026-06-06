import { AtomButton } from "@/components/atoms/button";
import { DateBadge } from "@/components/molecules/date-badge";
import { UserAvatar } from "@/components/molecules/user-avatar";
import { cn } from "@/lib/utils/cn";

import type { TaskPreview } from "@/components/types/design-system.types";

export interface TaskCardProps {
  task: TaskPreview;
  onSelect?: (taskId: string) => void;
  isDragging?: boolean;
  className?: string;
}

export function TaskCard({
  task,
  onSelect,
  isDragging = false,
  className,
}: TaskCardProps) {
  return (
    <article
      className={cn(
        "group rounded-lg border bg-card p-3 shadow-sm transition-shadow",
        "hover:shadow-md focus-within:ring-2 focus-within:ring-ring",
        isDragging && "opacity-60 shadow-lg ring-2 ring-ring",
        className,
      )}
      aria-label={`Task: ${task.title}`}
    >
      <AtomButton
        type="button"
        variant="ghost"
        className="h-auto w-full justify-start whitespace-normal p-0 text-left font-medium hover:bg-transparent"
        onClick={() => onSelect?.(task.id)}
        aria-describedby={task.dueDate ? `${task.id}-due` : undefined}
      >
        <span className="line-clamp-3 text-sm text-card-foreground">
          {task.title}
        </span>
      </AtomButton>

      <footer className="mt-3 flex items-center justify-between gap-2">
        <div id={`${task.id}-due`}>
          <DateBadge dueDate={task.dueDate} />
        </div>

        {task.assignee ? (
          <UserAvatar user={task.assignee} size="sm" />
        ) : null}
      </footer>
    </article>
  );
}
