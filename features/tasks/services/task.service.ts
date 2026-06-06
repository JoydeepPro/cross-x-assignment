import { taskRepository } from "@/features/tasks/services/task.repository";
import { TaskError } from "@/features/tasks/types/task.errors";

import type {
  CreateTaskInput,
  Task,
  TaskPositionUpdate,
  UpdateTaskInput,
} from "@/features/tasks/types/task.types";

function validateTitle(title: string): string {
  const trimmed = title.trim();

  if (!trimmed) {
    throw new TaskError("VALIDATION", "Task title is required.");
  }

  if (trimmed.length > 200) {
    throw new TaskError("VALIDATION", "Task title must be 200 characters or less.");
  }

  return trimmed;
}

function normalizeCreateInput(input: CreateTaskInput): CreateTaskInput {
  return {
    ...input,
    title: validateTitle(input.title),
    description: input.description?.trim() || null,
    position: Math.max(0, input.position),
  };
}

function normalizeUpdateInput(input: UpdateTaskInput): UpdateTaskInput {
  const normalized: UpdateTaskInput = { ...input };

  if (input.title !== undefined) {
    normalized.title = validateTitle(input.title);
  }

  if (input.description !== undefined) {
    normalized.description = input.description?.trim() || null;
  }

  if (input.position !== undefined) {
    normalized.position = Math.max(0, input.position);
  }

  return normalized;
}

export interface TaskService {
  fetchBoardTasks(boardId: string): Promise<Task[]>;
  fetchTask(taskId: string): Promise<Task>;
  createTask(input: CreateTaskInput): Promise<Task>;
  updateTask(taskId: string, input: UpdateTaskInput): Promise<Task>;
  deleteTask(taskId: string): Promise<void>;
  createQuickTask(
    boardId: string,
    columnId: string,
    title: string,
    position: number,
  ): Promise<Task>;
  batchUpdatePositions(updates: TaskPositionUpdate[]): Promise<Task[]>;
}

export const taskService: TaskService = {
  async fetchBoardTasks(boardId) {
    try {
      return await taskRepository.fetchByBoardId(boardId);
    } catch (error) {
      throw new TaskError(
        "FETCH_FAILED",
        error instanceof Error ? error.message : "Failed to fetch tasks.",
      );
    }
  },

  async fetchTask(taskId) {
    try {
      const task = await taskRepository.fetchById(taskId);

      if (!task) {
        throw new TaskError("NOT_FOUND", "Task not found.");
      }

      return task;
    } catch (error) {
      if (error instanceof TaskError) {
        throw error;
      }

      throw new TaskError(
        "FETCH_FAILED",
        error instanceof Error ? error.message : "Failed to fetch task.",
      );
    }
  },

  async createTask(input) {
    try {
      return await taskRepository.create(normalizeCreateInput(input));
    } catch (error) {
      if (error instanceof TaskError) {
        throw error;
      }

      throw new TaskError(
        "CREATE_FAILED",
        error instanceof Error ? error.message : "Failed to create task.",
      );
    }
  },

  async updateTask(taskId, input) {
    try {
      return await taskRepository.update(taskId, normalizeUpdateInput(input));
    } catch (error) {
      if (error instanceof TaskError) {
        throw error;
      }

      throw new TaskError(
        "UPDATE_FAILED",
        error instanceof Error ? error.message : "Failed to update task.",
      );
    }
  },

  async deleteTask(taskId) {
    try {
      await taskRepository.remove(taskId);
    } catch (error) {
      throw new TaskError(
        "DELETE_FAILED",
        error instanceof Error ? error.message : "Failed to delete task.",
      );
    }
  },

  async createQuickTask(boardId, columnId, title, position) {
    return taskService.createTask({
      boardId,
      columnId,
      title,
      position,
    });
  },

  async batchUpdatePositions(updates) {
    if (updates.length === 0) {
      return [];
    }

    try {
      return await taskRepository.updatePositions(updates);
    } catch (error) {
      throw new TaskError(
        "UPDATE_FAILED",
        error instanceof Error ? error.message : "Failed to update task positions.",
      );
    }
  },
};
