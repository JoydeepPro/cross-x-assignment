"use client";

import { useCallback, useState } from "react";

import { useTaskActions } from "@/features/tasks/stores/task-store.selectors";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import { notifyError, notifySuccess } from "@/lib/notify";

interface UseDeleteTaskResult {
  deleteTask: (taskId: string) => Promise<boolean>;
  isDeleting: boolean;
  error: string | null;
}

function getTaskErrorMessage(): string | null {
  const { request } = useTaskStore.getState();
  return request.status === "error" ? request.error : null;
}

export function useDeleteTask(): UseDeleteTaskResult {
  const { deleteTask } = useTaskActions();
  const request = useTaskStore((state) => state.request);
  const [localError, setLocalError] = useState<string | null>(null);

  const remove = useCallback(async (taskId: string) => {
    setLocalError(null);
    const success = await deleteTask(taskId);

    if (success) {
      notifySuccess("Task deleted");
      return true;
    }

    const message = getTaskErrorMessage();
    if (message) {
      setLocalError(message);
      notifyError("Could not delete task", { description: message });
    }

    return false;
  }, [deleteTask]);

  return {
    deleteTask: remove,
    isDeleting: request.status === "saving",
    error: localError ?? (request.status === "error" ? request.error : null),
  };
}
