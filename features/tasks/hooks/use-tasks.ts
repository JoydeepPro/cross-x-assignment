"use client";

import { useMemo } from "react";

import {
  useTaskActions,
  useTasksForColumn,
} from "@/features/tasks/stores/task-store.selectors";
import { useTaskStore } from "@/features/tasks/stores/task-store";

import type { Task } from "@/features/tasks/types/task.types";

interface UseTasksResult {
  tasks: Task[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  fetchTasks: (boardId: string) => Promise<void>;
  hydrateBoardTasks: (boardId: string, tasks: Task[]) => void;
}

export function useTasks(boardId: string): UseTasksResult {
  const tasksById = useTaskStore((state) => state.tasksById);
  const request = useTaskStore((state) => state.request);
  const { fetchTasks, hydrateBoardTasks } = useTaskActions();

  const tasks = useMemo(
    () =>
      Object.values(tasksById)
        .filter((task) => task.boardId === boardId)
        .sort((a, b) => a.position - b.position),
    [tasksById, boardId],
  );

  return {
    tasks,
    isLoading: request.status === "loading",
    isSaving: request.status === "saving",
    error: request.status === "error" ? request.error : null,
    fetchTasks,
    hydrateBoardTasks,
  };
}

export function useColumnTasks(columnId: string) {
  const tasks = useTasksForColumn(columnId);
  const isSaving = useTaskStore((state) => state.request.status === "saving");

  return { tasks, isSaving };
}
