"use client";

import { useCallback, useEffect, useMemo } from "react";

import { mapColumnsToPreviews } from "@/features/boards/utils/board-view.mapper";
import { useCreateTask } from "@/features/tasks/hooks/use-create-task";
import { useDeleteTask } from "@/features/tasks/hooks/use-delete-task";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import { useUpdateTask } from "@/features/tasks/hooks/use-update-task";
import { useTaskById } from "@/features/tasks/stores/task-store.selectors";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import { useTaskModalState, useUiActions } from "@/stores/ui-store.selectors";

import type { Column } from "@/features/columns/types/column.types";
import type { TaskModalCreateContext } from "@/features/tasks/types/task-modal.types";
import type { Task } from "@/features/tasks/types/task.types";

interface UseTaskCrudOptions {
  boardId: string;
  columns: Column[];
  initialTasks: Task[];
}

export function useTaskCrud({
  boardId,
  columns,
  initialTasks,
}: UseTaskCrudOptions) {
  const taskIdsByColumn = useTaskStore((state) => state.taskIdsByColumn);
  const { hydrateBoardTasks } = useTasks(boardId);
  const { createQuickTask, createFromForm, isCreating } = useCreateTask();
  const { updateFromForm, isUpdating } = useUpdateTask();
  const { deleteTask, isDeleting } = useDeleteTask();
  const { openTaskModal, openCreateTaskModal, closeTaskModal } = useUiActions();
  const {
    isOpen,
    mode: taskModalMode,
    taskId: selectedTaskId,
    createColumnId,
  } = useTaskModalState();

  useEffect(() => {
    hydrateBoardTasks(boardId, initialTasks);
  }, [boardId, initialTasks, hydrateBoardTasks]);

  const { tasks } = useTasks(boardId);

  const columnPreviews = useMemo(
    () => mapColumnsToPreviews(columns, tasks),
    [columns, tasks],
  );

  const selectedTask = useTaskById(selectedTaskId);
  const modalTask = selectedTask
    ? {
        id: selectedTask.id,
        title: selectedTask.title,
        description: selectedTask.description,
        dueDate: selectedTask.dueDate,
      }
    : null;

  const createContext: TaskModalCreateContext | undefined =
    taskModalMode === "create" && createColumnId
      ? {
          boardId,
          columnId: createColumnId,
          position: (taskIdsByColumn[createColumnId] ?? []).length,
        }
      : undefined;

  const handleQuickAdd = useCallback(
    async (columnId: string, title: string) => {
      const position = (taskIdsByColumn[columnId] ?? []).length;
      return createQuickTask(boardId, columnId, title, position);
    },
    [boardId, createQuickTask, taskIdsByColumn],
  );

  const handleCreate = useCallback(
    async (
      values: Parameters<typeof createFromForm>[0],
      context: Parameters<typeof createFromForm>[1],
    ) => createFromForm(values, context),
    [createFromForm],
  );

  const handleUpdate = useCallback(
    async (taskId: string, values: Parameters<typeof updateFromForm>[1]) =>
      updateFromForm(taskId, values),
    [updateFromForm],
  );

  const handleDelete = useCallback(
    async (taskId: string) => {
      const success = await deleteTask(taskId);
      if (success) {
        closeTaskModal();
      }
      return success;
    },
    [deleteTask, closeTaskModal],
  );

  const isSaving = isCreating || isUpdating || isDeleting;

  return {
    columnPreviews,
    modal: {
      mode: taskModalMode,
      isOpen,
      task: modalTask,
      createContext,
      onOpenChange: (open: boolean) => {
        if (!open) {
          closeTaskModal();
        }
      },
    },
    actions: {
      onTaskSelect: openTaskModal,
      onOpenCreateModal: openCreateTaskModal,
      onQuickAdd: handleQuickAdd,
      onCreate: handleCreate,
      onUpdate: handleUpdate,
      onDelete: handleDelete,
    },
    isSaving,
  };
}
