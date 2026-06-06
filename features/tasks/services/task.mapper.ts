import type { Task } from "@/features/tasks/types/task.types";

export interface TaskRow {
  id: string;
  board_id: string;
  column_id: string;
  title: string;
  description: string | null;
  position: number;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    boardId: row.board_id,
    columnId: row.column_id,
    title: row.title,
    description: row.description,
    position: row.position,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
