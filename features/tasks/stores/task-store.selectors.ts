import { useShallow } from "zustand/react/shallow";

import { useTaskStore } from "@/features/tasks/stores/task-store";

import type { Task } from "@/features/tasks/types/task.types";
import type { TaskStore } from "@/features/tasks/stores/task-store";

export const selectActiveBoardId = (state: TaskStore) => state.activeBoardId;

export const selectTasksById = (state: TaskStore) => state.tasksById;

export const selectTaskIdsByColumn = (state: TaskStore) => state.taskIdsByColumn;

export const selectTaskRequest = (state: TaskStore) => state.request;

export const selectIsTasksLoading = (state: TaskStore) =>
  state.request.status === "loading";

export const selectIsTasksSaving = (state: TaskStore) =>
  state.request.status === "saving";

export const selectTaskById = (taskId: string) => (state: TaskStore) =>
  state.tasksById[taskId] ?? null;

export const selectTasksForColumn = (columnId: string) => (state: TaskStore): Task[] => {
  const ids = state.taskIdsByColumn[columnId] ?? [];
  return ids
    .map((id) => state.tasksById[id])
    .filter((task): task is Task => task !== undefined);
};

export const selectTaskActions = (state: TaskStore) => ({
  hydrateBoardTasks: state.hydrateBoardTasks,
  clearTasks: state.clearTasks,
  applyLocalLayout: state.applyLocalLayout,
  fetchTasks: state.fetchTasks,
  createTask: state.createTask,
  updateTask: state.updateTask,
  deleteTask: state.deleteTask,
  moveTask: state.moveTask,
  reorderTasks: state.reorderTasks,
  persistLayout: state.persistLayout,
});

export function useTasksForColumn(columnId: string) {
  return useTaskStore(useShallow(selectTasksForColumn(columnId)));
}

export function useTaskById(taskId: string | null) {
  return useTaskStore(taskId ? selectTaskById(taskId) : () => null);
}

export function useTaskActions() {
  return useTaskStore(useShallow(selectTaskActions));
}
