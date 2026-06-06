import { Calendar } from "lucide-react";

import { AtomBadge } from "@/components/atoms/badge";
import { cn } from "@/lib/utils/cn";
import {
  formatDueDate,
  getDueDateStatus,
  parseDueDate,
} from "@/lib/utils/date";

import type { DueDateStatus } from "@/components/types/design-system.types";

export interface DateBadgeProps {
  dueDate?: Date | string | null;
  className?: string;
}

const statusStyles: Record<Exclude<DueDateStatus, "none">, string> = {
  overdue: "border-transparent bg-due-overdue/15 text-due-overdue",
  "due-soon": "border-transparent bg-due-soon/15 text-due-soon",
  normal: "border-transparent bg-muted text-due-normal",
};

export function DateBadge({ dueDate, className }: DateBadgeProps) {
  const status = getDueDateStatus(dueDate);
  const label = formatDueDate(dueDate);

  if (status === "none" || !label) {
    return null;
  }

  return (
    <AtomBadge
      variant="outline"
      size="sm"
      className={cn("gap-1 font-normal", statusStyles[status], className)}
    >
      <Calendar className="size-3" aria-hidden="true" />
      <time dateTime={parseDueDate(dueDate)?.toISOString()}>
        {label}
      </time>
    </AtomBadge>
  );
}
