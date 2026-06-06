import { arrayMove } from "@dnd-kit/sortable";

import { COLUMN_DROPPABLE_PREFIX } from "@/features/drag-and-drop/types/drag-drop.types";

import type { TaskPositionUpdate } from "@/features/tasks/types/task.types";

export function getColumnDroppableId(columnId: string): string {
  return `${COLUMN_DROPPABLE_PREFIX}${columnId}`;
}

export function parseColumnDroppableId(id: string): string | null {
  if (!id.startsWith(COLUMN_DROPPABLE_PREFIX)) {
    return null;
  }

  return id.slice(COLUMN_DROPPABLE_PREFIX.length);
}

export function findColumnForTask(
  taskIdsByColumn: Record<string, string[]>,
  taskId: string,
): string | null {
  for (const [columnId, ids] of Object.entries(taskIdsByColumn)) {
    if (ids.includes(taskId)) {
      return columnId;
    }
  }

  return null;
}

export function resolveOverColumnId(
  overId: string,
  taskIdsByColumn: Record<string, string[]>,
): string | null {
  const columnFromDroppable = parseColumnDroppableId(overId);

  if (columnFromDroppable) {
    return columnFromDroppable;
  }

  return findColumnForTask(taskIdsByColumn, overId);
}

export function resolveOverIndex(
  overId: string,
  overColumnId: string,
  taskIdsByColumn: Record<string, string[]>,
): number {
  if (parseColumnDroppableId(overId)) {
    return taskIdsByColumn[overColumnId]?.length ?? 0;
  }

  const index = taskIdsByColumn[overColumnId]?.indexOf(overId) ?? -1;
  return index === -1 ? (taskIdsByColumn[overColumnId]?.length ?? 0) : index;
}

export function cloneTaskIdsByColumn(
  taskIdsByColumn: Record<string, string[]>,
): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(taskIdsByColumn).map(([columnId, ids]) => [columnId, [...ids]]),
  );
}

export function reorderKanbanTasks(
  taskIdsByColumn: Record<string, string[]>,
  activeId: string,
  overId: string,
): Record<string, string[]> | null {
  const activeColumnId = findColumnForTask(taskIdsByColumn, activeId);
  const overColumnId = resolveOverColumnId(overId, taskIdsByColumn);

  if (!activeColumnId || !overColumnId) {
    return null;
  }

  const activeIndex = taskIdsByColumn[activeColumnId]?.indexOf(activeId) ?? -1;

  if (activeIndex === -1) {
    return null;
  }

  const overIndex = resolveOverIndex(overId, overColumnId, taskIdsByColumn);
  const next = cloneTaskIdsByColumn(taskIdsByColumn);

  if (activeColumnId === overColumnId) {
    next[activeColumnId] = arrayMove(next[activeColumnId], activeIndex, overIndex);
    return next;
  }

  const [movedTask] = next[activeColumnId].splice(activeIndex, 1);

  if (!movedTask) {
    return null;
  }

  if (!next[overColumnId]) {
    next[overColumnId] = [];
  }

  next[overColumnId].splice(overIndex, 0, movedTask);
  return next;
}

export function buildPositionUpdates(
  taskIdsByColumn: Record<string, string[]>,
  previousLayout: Record<string, string[]>,
): TaskPositionUpdate[] {
  const updates: TaskPositionUpdate[] = [];

  for (const [columnId, taskIds] of Object.entries(taskIdsByColumn)) {
    taskIds.forEach((taskId, position) => {
      const previousColumn = findColumnForTask(previousLayout, taskId);
      const previousPosition =
        previousColumn !== null
          ? (previousLayout[previousColumn]?.indexOf(taskId) ?? -1)
          : -1;

      if (previousColumn !== columnId || previousPosition !== position) {
        updates.push({
          id: taskId,
          columnId,
          position,
        });
      }
    });
  }

  return updates;
}

export function hasLayoutChanged(
  current: Record<string, string[]>,
  previous: Record<string, string[]>,
): boolean {
  return buildPositionUpdates(current, previous).length > 0;
}
