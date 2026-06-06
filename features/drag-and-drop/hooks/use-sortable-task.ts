"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface UseSortableTaskOptions {
  taskId: string;
  columnId: string;
  disabled?: boolean;
}

export function useSortableTask({
  taskId,
  columnId,
  disabled = false,
}: UseSortableTaskOptions) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: taskId,
    data: {
      type: "task",
      columnId,
    },
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return {
    setNodeRef,
    style,
    attributes,
    listeners,
    isDragging,
  };
}
