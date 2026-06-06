"use client";

import {
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useCallback, useRef, useState } from "react";

import {
  computeDragOverLayout,
  createLayoutSnapshot,
} from "@/features/drag-and-drop/services/drag-drop.service";
import { findColumnForTask } from "@/features/drag-and-drop/utils/kanban-order";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import { notifyError } from "@/lib/notify";
import { useUiActions } from "@/stores/ui-store.selectors";

interface UseKanbanDndResult {
  sensors: ReturnType<typeof useSensors>;
  activeTaskId: string | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragOver: (event: DragOverEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onDragCancel: () => void;
}

export function useKanbanDragAndDrop(): UseKanbanDndResult {
  const applyLocalLayout = useTaskStore((state) => state.applyLocalLayout);
  const persistLayout = useTaskStore((state) => state.persistLayout);
  const taskIdsByColumn = useTaskStore((state) => state.taskIdsByColumn);
  const { startDraggingTask, stopDraggingTask } = useUiActions();

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const dragStartLayoutRef = useRef<Record<string, string[]>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragStart = useCallback(
    (event: DragStartEvent) => {
      const taskId = String(event.active.id);
      const columnId = findColumnForTask(taskIdsByColumn, taskId);

      dragStartLayoutRef.current = createLayoutSnapshot(taskIdsByColumn);
      setActiveTaskId(taskId);

      if (columnId) {
        startDraggingTask(taskId, columnId);
      }
    },
    [taskIdsByColumn, startDraggingTask],
  );

  const onDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;

      if (!over) {
        return;
      }

      const result = computeDragOverLayout(
        useTaskStore.getState().taskIdsByColumn,
        String(active.id),
        String(over.id),
      );

      if (result?.hasChanged) {
        applyLocalLayout(result.taskIdsByColumn);
      }
    },
    [applyLocalLayout],
  );

  const onDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTaskId(null);
      stopDraggingTask();

      if (!over) {
        applyLocalLayout(dragStartLayoutRef.current);
        return;
      }

      const result = computeDragOverLayout(
        useTaskStore.getState().taskIdsByColumn,
        String(active.id),
        String(over.id),
      );

      if (result?.hasChanged) {
        applyLocalLayout(result.taskIdsByColumn);
      }

      const saved = await persistLayout(dragStartLayoutRef.current);

      if (!saved) {
        const { request } = useTaskStore.getState();
        if (request.status === "error") {
          notifyError("Could not save task position", {
            description: request.error ?? undefined,
          });
        }
      }
    },
    [applyLocalLayout, persistLayout, stopDraggingTask],
  );

  const onDragCancel = useCallback(() => {
    setActiveTaskId(null);
    stopDraggingTask();
    applyLocalLayout(dragStartLayoutRef.current);
  }, [applyLocalLayout, stopDraggingTask]);

  return {
    sensors,
    activeTaskId,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  };
}
