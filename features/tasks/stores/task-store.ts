import { create } from "zustand";

import {
  applyLayoutToTasks,
  computeDropUpdates,
  createLayoutSnapshot,
} from "@/features/drag-and-drop/services/drag-drop.service";
import { taskService } from "@/features/tasks/services/task.service";
import {
  errorState,
  initialRequestState,
  loadingState,
  savingState,
  successState,
} from "@/stores/types/store.types";
import { createOptimisticId, reorderIds } from "@/stores/utils/optimistic";

import type {
  CreateTaskInput,
  MoveTaskInput,
  Task,
  TaskPositionUpdate,
  UpdateTaskInput,
} from "@/features/tasks/types/task.types";
import type { RequestState } from "@/stores/types/store.types";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface TaskStoreState {
  activeBoardId: string | null;
  tasksById: Record<string, Task>;
  taskIdsByColumn: Record<string, string[]>;
  request: RequestState;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export interface TaskStoreActions {
  // Sync
  hydrateBoardTasks: (boardId: string, tasks: Task[]) => void;
  clearTasks: () => void;
  applyLocalLayout: (taskIdsByColumn: Record<string, string[]>) => void;

  // Tasks — async
  fetchTasks: (boardId: string) => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<Task | null>;
  updateTask: (taskId: string, input: UpdateTaskInput) => Promise<Task | null>;
  deleteTask: (taskId: string) => Promise<boolean>;
  moveTask: (input: MoveTaskInput) => Promise<Task | null>;
  reorderTasks: (updates: TaskPositionUpdate[]) => Promise<boolean>;
  persistLayout: (initialLayout: Record<string, string[]>) => Promise<boolean>;
}

export type TaskStore = TaskStoreState & TaskStoreActions;

const initialState: TaskStoreState = {
  activeBoardId: null,
  tasksById: {},
  taskIdsByColumn: {},
  request: initialRequestState,
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildColumnIndex(tasks: Task[]): Record<string, string[]> {
  const index: Record<string, string[]> = {};

  for (const task of tasks) {
    if (!index[task.columnId]) {
      index[task.columnId] = [];
    }
    index[task.columnId].push(task.id);
  }

  for (const columnId of Object.keys(index)) {
    index[columnId].sort((a, b) => {
      const taskA = tasks.find((task) => task.id === a);
      const taskB = tasks.find((task) => task.id === b);
      return (taskA?.position ?? 0) - (taskB?.position ?? 0);
    });
  }

  return index;
}

function buildTaskMap(tasks: Task[]): Record<string, Task> {
  return Object.fromEntries(tasks.map((task) => [task.id, task]));
}

function applyMove(
  state: TaskStoreState,
  input: MoveTaskInput,
): Pick<TaskStoreState, "tasksById" | "taskIdsByColumn"> {
  const task = state.tasksById[input.taskId];

  if (!task) {
    return {
      tasksById: state.tasksById,
      taskIdsByColumn: state.taskIdsByColumn,
    };
  }

  const updatedTask: Task = {
    ...task,
    columnId: input.columnId,
    position: input.position,
    updatedAt: new Date().toISOString(),
  };

  const tasksById = { ...state.tasksById, [input.taskId]: updatedTask };
  const taskIdsByColumn = { ...state.taskIdsByColumn };

  for (const columnId of Object.keys(taskIdsByColumn)) {
    taskIdsByColumn[columnId] = taskIdsByColumn[columnId].filter(
      (id) => id !== input.taskId,
    );
  }

  if (!taskIdsByColumn[input.columnId]) {
    taskIdsByColumn[input.columnId] = [];
  }

  taskIdsByColumn[input.columnId] = reorderIds(
    taskIdsByColumn[input.columnId],
    input.taskId,
    input.position,
  );

  return { tasksById, taskIdsByColumn };
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useTaskStore = create<TaskStore>()((set, get) => ({
  ...initialState,

  hydrateBoardTasks: (boardId, tasks) =>
    set({
      activeBoardId: boardId,
      tasksById: buildTaskMap(tasks),
      taskIdsByColumn: buildColumnIndex(tasks),
      request: successState(),
    }),

  clearTasks: () => set({ ...initialState }),

  applyLocalLayout: (taskIdsByColumn) =>
    set((state) => ({
      taskIdsByColumn,
      tasksById: applyLayoutToTasks(state.tasksById, taskIdsByColumn),
    })),

  fetchTasks: async (boardId) => {
    set({ activeBoardId: boardId, request: loadingState() });

    try {
      const tasks = await taskService.fetchBoardTasks(boardId);
      set({
        tasksById: buildTaskMap(tasks),
        taskIdsByColumn: buildColumnIndex(tasks),
        request: successState(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch tasks.";
      set({ request: errorState(message) });
    }
  },

  createTask: async (input) => {
    const optimisticId = createOptimisticId();
    const optimisticTask: Task = {
      id: optimisticId,
      boardId: input.boardId,
      columnId: input.columnId,
      title: input.title,
      description: input.description ?? null,
      position: input.position,
      dueDate: input.dueDate ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const previous = {
      tasksById: get().tasksById,
      taskIdsByColumn: get().taskIdsByColumn,
    };

    const tasksById = { ...previous.tasksById, [optimisticId]: optimisticTask };
    const taskIdsByColumn = { ...previous.taskIdsByColumn };
    const columnIds = taskIdsByColumn[input.columnId] ?? [];
    taskIdsByColumn[input.columnId] = reorderIds(
      columnIds,
      optimisticId,
      input.position,
    );

    set({ tasksById, taskIdsByColumn, request: savingState() });

    try {
      const task = await taskService.createTask(input);
      const nextTasksById = { ...get().tasksById };
      delete nextTasksById[optimisticId];
      nextTasksById[task.id] = task;

      const nextTaskIdsByColumn = { ...get().taskIdsByColumn };
      nextTaskIdsByColumn[input.columnId] = (
        nextTaskIdsByColumn[input.columnId] ?? []
      ).map((id) => (id === optimisticId ? task.id : id));

      set({
        tasksById: nextTasksById,
        taskIdsByColumn: nextTaskIdsByColumn,
        request: successState(),
      });
      return task;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create task.";
      set({
        tasksById: previous.tasksById,
        taskIdsByColumn: previous.taskIdsByColumn,
        request: errorState(message),
      });
      return null;
    }
  },

  updateTask: async (taskId, input) => {
    const previous = {
      tasksById: get().tasksById,
      taskIdsByColumn: get().taskIdsByColumn,
    };
    const current = previous.tasksById[taskId];

    if (!current) {
      return null;
    }

    const optimisticTask: Task = {
      ...current,
      ...input,
      title: input.title ?? current.title,
      description:
        input.description !== undefined ? input.description : current.description,
      columnId: input.columnId ?? current.columnId,
      position: input.position ?? current.position,
      dueDate: input.dueDate !== undefined ? input.dueDate : current.dueDate,
      updatedAt: new Date().toISOString(),
    };

    let nextState: Pick<TaskStoreState, "tasksById" | "taskIdsByColumn"> = {
      tasksById: { ...previous.tasksById, [taskId]: optimisticTask },
      taskIdsByColumn: { ...previous.taskIdsByColumn },
    };

    if (input.columnId !== undefined || input.position !== undefined) {
      nextState = applyMove(get(), {
        taskId,
        boardId: current.boardId,
        columnId: optimisticTask.columnId,
        position: optimisticTask.position,
      });
    }

    set({ ...nextState, request: savingState() });

    try {
      const task = await taskService.updateTask(taskId, input);
      set((state) => ({
        tasksById: { ...state.tasksById, [task.id]: task },
        request: successState(),
      }));
      return task;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update task.";
      set({
        tasksById: previous.tasksById,
        taskIdsByColumn: previous.taskIdsByColumn,
        request: errorState(message),
      });
      return null;
    }
  },

  deleteTask: async (taskId) => {
    const previous = {
      tasksById: get().tasksById,
      taskIdsByColumn: get().taskIdsByColumn,
    };
    const task = previous.tasksById[taskId];

    if (!task) {
      return false;
    }

    const tasksById = { ...previous.tasksById };
    delete tasksById[taskId];

    const taskIdsByColumn = { ...previous.taskIdsByColumn };
    taskIdsByColumn[task.columnId] = (taskIdsByColumn[task.columnId] ?? []).filter(
      (id) => id !== taskId,
    );

    set({ tasksById, taskIdsByColumn, request: savingState() });

    try {
      await taskService.deleteTask(taskId);
      set({ request: successState() });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete task.";
      set({
        tasksById: previous.tasksById,
        taskIdsByColumn: previous.taskIdsByColumn,
        request: errorState(message),
      });
      return false;
    }
  },

  moveTask: async (input) => {
    const previous = {
      tasksById: get().tasksById,
      taskIdsByColumn: get().taskIdsByColumn,
    };

    set({ ...applyMove(get(), input), request: savingState() });

    try {
      const task = await taskService.updateTask(input.taskId, {
        columnId: input.columnId,
        position: input.position,
      });
      set((state) => ({
        tasksById: { ...state.tasksById, [task.id]: task },
        request: successState(),
      }));
      return task;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to move task.";
      set({
        tasksById: previous.tasksById,
        taskIdsByColumn: previous.taskIdsByColumn,
        request: errorState(message),
      });
      return null;
    }
  },

  reorderTasks: async (updates) => {
    if (updates.length === 0) {
      return true;
    }

    const previous = {
      tasksById: get().tasksById,
      taskIdsByColumn: createLayoutSnapshot(get().taskIdsByColumn),
    };

    set({ request: savingState() });

    try {
      const tasks = await taskService.batchUpdatePositions(updates);
      const merged = { ...get().tasksById };

      for (const task of tasks) {
        merged[task.id] = task;
      }

      set({ tasksById: merged, request: successState() });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to reorder tasks.";
      set({
        tasksById: previous.tasksById,
        taskIdsByColumn: previous.taskIdsByColumn,
        request: errorState(message),
      });
      return false;
    }
  },

  persistLayout: async (initialLayout) => {
    const updates = computeDropUpdates(get().taskIdsByColumn, initialLayout);
    return get().reorderTasks(updates);
  },
}));
