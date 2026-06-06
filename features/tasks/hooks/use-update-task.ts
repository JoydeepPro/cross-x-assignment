"use client";

import { useCallback, useState } from "react";

import { mapFormToUpdateInput } from "@/features/tasks/schemas/task.schema";
import { useTaskActions } from "@/features/tasks/stores/task-store.selectors";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import { notifyError, notifySuccess } from "@/lib/notify";

import type { TaskFormValues } from "@/features/tasks/schemas/task.schema";
import type { Task, UpdateTaskInput } from "@/features/tasks/types/task.types";

interface UseUpdateTaskResult {
  updateTask: (taskId: string, input: UpdateTaskInput) => Promise<Task | null>;
  updateFromForm: (taskId: string, values: TaskFormValues) => Promise<boolean>;
  isUpdating: boolean;
  error: string | null;
}

function getTaskErrorMessage(): string | null {
  const { request } = useTaskStore.getState();
  return request.status === "error" ? request.error : null;
}

export function useUpdateTask(): UseUpdateTaskResult {
  const { updateTask } = useTaskActions();
  const request = useTaskStore((state) => state.request);
  const [localError, setLocalError] = useState<string | null>(null);

  const update = useCallback(async (taskId: string, input: UpdateTaskInput) => {
    setLocalError(null);
    const task = await updateTask(taskId, input);

    if (task) {
      notifySuccess("Task updated");
      return task;
    }

    const message = getTaskErrorMessage();
    if (message) {
      setLocalError(message);
      notifyError("Could not update task", { description: message });
    }

    return null;
  }, [updateTask]);

  const updateFromForm = useCallback(
    async (taskId: string, values: TaskFormValues) => {
      const input = mapFormToUpdateInput(values);
      const task = await update(taskId, input);
      return task !== null;
    },
    [update],
  );

  return {
    updateTask: update,
    updateFromForm,
    isUpdating: request.status === "saving",
    error: localError ?? (request.status === "error" ? request.error : null),
  };
}
