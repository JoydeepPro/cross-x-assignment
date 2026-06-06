export interface Task {
  id: string;
  boardId: string;
  columnId: string;
  title: string;
  description: string | null;
  position: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  boardId: string;
  columnId: string;
  title: string;
  description?: string | null;
  position: number;
  dueDate?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  columnId?: string;
  position?: number;
  dueDate?: string | null;
}

export interface MoveTaskInput {
  taskId: string;
  boardId: string;
  columnId: string;
  position: number;
}

export interface TaskPositionUpdate {
  id: string;
  columnId: string;
  position: number;
}
