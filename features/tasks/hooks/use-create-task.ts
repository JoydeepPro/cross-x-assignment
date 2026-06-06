"use client";

import { useCallback, useState } from "react";

import { mapFormToCreateInput } from "@/features/tasks/schemas/task.schema";
import { useTaskActions } from "@/features/tasks/stores/task-store.selectors";
import { useTaskStore } from "@/features/tasks/stores/task-store";
import { notifyError, notifySuccess } from "@/lib/notify";

import type { TaskFormValues } from "@/features/tasks/schemas/task.schema";
import type { TaskModalCreateContext } from "@/features/tasks/types/task-modal.types";
import type { CreateTaskInput, Task } from "@/features/tasks/types/task.types";

interface UseCreateTaskResult {
  createTask: (input: CreateTaskInput) => Promise<Task | null>;
  createQuickTask: (
    boardId: string,
    columnId: string,
    title: string,
    position: number,
  ) => Promise<boolean>;
  createFromForm: (
    values: TaskFormValues,
    context: TaskModalCreateContext,
  ) => Promise<boolean>;
  isCreating: boolean;
  error: string | null;
}

function getTaskErrorMessage(): string | null {
  const { request } = useTaskStore.getState();
  return request.status === "error" ? request.error : null;
}

export function useCreateTask(): UseCreateTaskResult {
  const { createTask } = useTaskActions();
  const request = useTaskStore((state) => state.request);
  const [localError, setLocalError] = useState<string | null>(null);

  const create = useCallback(async (input: CreateTaskInput) => {
    setLocalError(null);
    const task = await createTask(input);

    if (task) {
      notifySuccess("Task created", { description: task.title });
      return task;
    }

    const message = getTaskErrorMessage();
    if (message) {
      setLocalError(message);
      notifyError("Could not create task", { description: message });
    }

    return null;
  }, [createTask]);

  const createQuickTask = useCallback(
    async (
      boardId: string,
      columnId: string,
      title: string,
      position: number,
    ) => {
      const task = await create({
        boardId,
        columnId,
        title,
        position,
      });
      return task !== null;
    },
    [create],
  );

  const createFromForm = useCallback(
    async (values: TaskFormValues, context: TaskModalCreateContext) => {
      const input = mapFormToCreateInput(values, context);
      const task = await create(input);
      return task !== null;
    },
    [create],
  );

  return {
    createTask: create,
    createQuickTask,
    createFromForm,
    isCreating: request.status === "saving",
    error: localError ?? (request.status === "error" ? request.error : null),
  };
}
