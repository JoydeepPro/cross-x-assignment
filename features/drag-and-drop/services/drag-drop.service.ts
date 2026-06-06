import {
  buildPositionUpdates,
  cloneTaskIdsByColumn,
  reorderKanbanTasks,
} from "@/features/drag-and-drop/utils/kanban-order";
import { taskService } from "@/features/tasks/services/task.service";

import type { KanbanDropResult } from "@/features/drag-and-drop/types/drag-drop.types";
import type { Task, TaskPositionUpdate } from "@/features/tasks/types/task.types";

export function computeDragOverLayout(
  taskIdsByColumn: Record<string, string[]>,
  activeId: string,
  overId: string,
): KanbanDropResult | null {
  const nextLayout = reorderKanbanTasks(taskIdsByColumn, activeId, overId);

  if (!nextLayout) {
    return null;
  }

  return {
    taskIdsByColumn: nextLayout,
    hasChanged: hasLayoutChanged(nextLayout, taskIdsByColumn),
  };
}

function hasLayoutChanged(
  next: Record<string, string[]>,
  current: Record<string, string[]>,
): boolean {
  return buildPositionUpdates(next, current).length > 0;
}

export function computeDropUpdates(
  finalLayout: Record<string, string[]>,
  initialLayout: Record<string, string[]>,
): TaskPositionUpdate[] {
  return buildPositionUpdates(finalLayout, initialLayout);
}

export function applyLayoutToTasks(
  tasksById: Record<string, Task>,
  taskIdsByColumn: Record<string, string[]>,
): Record<string, Task> {
  const nextTasks = { ...tasksById };

  for (const [columnId, taskIds] of Object.entries(taskIdsByColumn)) {
    taskIds.forEach((taskId, position) => {
      const task = nextTasks[taskId];

      if (!task) {
        return;
      }

      nextTasks[taskId] = {
        ...task,
        columnId,
        position,
        updatedAt: new Date().toISOString(),
      };
    });
  }

  return nextTasks;
}

export async function persistTaskPositions(
  updates: TaskPositionUpdate[],
): Promise<Task[]> {
  if (updates.length === 0) {
    return [];
  }

  return taskService.batchUpdatePositions(updates);
}

export function createLayoutSnapshot(
  taskIdsByColumn: Record<string, string[]>,
): Record<string, string[]> {
  return cloneTaskIdsByColumn(taskIdsByColumn);
}
