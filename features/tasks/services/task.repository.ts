import { createClient } from "@/lib/supabase/client";

import { mapTaskRow, type TaskRow } from "@/features/tasks/services/task.mapper";

import type {
  CreateTaskInput,
  MoveTaskInput,
  Task,
  TaskPositionUpdate,
  UpdateTaskInput,
} from "@/features/tasks/types/task.types";

export interface TaskRepository {
  fetchByBoardId(boardId: string): Promise<Task[]>;
  fetchById(taskId: string): Promise<Task | null>;
  create(input: CreateTaskInput): Promise<Task>;
  update(taskId: string, input: UpdateTaskInput): Promise<Task>;
  remove(taskId: string): Promise<void>;
  move(input: MoveTaskInput): Promise<Task>;
  updatePositions(updates: TaskPositionUpdate[]): Promise<Task[]>;
}

export const taskRepository: TaskRepository = {
  async fetchByBoardId(boardId) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("board_id", boardId)
      .order("position", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (data as TaskRow[]).map(mapTaskRow);
  },

  async fetchById(taskId) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", taskId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapTaskRow(data as TaskRow) : null;
  },

  async create(input) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        board_id: input.boardId,
        column_id: input.columnId,
        title: input.title,
        description: input.description ?? null,
        position: input.position,
        due_date: input.dueDate ?? null,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapTaskRow(data as TaskRow);
  },

  async update(taskId, input) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .update({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.columnId !== undefined ? { column_id: input.columnId } : {}),
        ...(input.position !== undefined ? { position: input.position } : {}),
        ...(input.dueDate !== undefined ? { due_date: input.dueDate } : {}),
      })
      .eq("id", taskId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapTaskRow(data as TaskRow);
  },

  async remove(taskId) {
    const supabase = createClient();
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async move({ taskId, columnId, position }) {
    return taskRepository.update(taskId, { columnId, position });
  },

  async updatePositions(updates) {
    const supabase = createClient();

    const results = await Promise.all(
      updates.map((update) =>
        supabase
          .from("tasks")
          .update({
            column_id: update.columnId,
            position: update.position,
          })
          .eq("id", update.id)
          .select("*")
          .single(),
      ),
    );

    const failed = results.find((result) => result.error);

    if (failed?.error) {
      throw new Error(failed.error.message);
    }

    return results
      .map((result) => result.data as TaskRow | null)
      .filter((row): row is TaskRow => row !== null)
      .map(mapTaskRow);
  },
};
