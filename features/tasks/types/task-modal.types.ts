import type { TaskFormValues } from "@/features/tasks/schemas/task.schema";

export type TaskModalMode = "create" | "edit";

export interface TaskModalTask {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
}

export interface TaskModalCreateContext {
  boardId: string;
  columnId: string;
  position: number;
}

export interface TaskModalProps {
  mode: TaskModalMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: TaskModalTask | null;
  createContext?: TaskModalCreateContext;
  onCreate?: (
    values: TaskFormValues,
    context: TaskModalCreateContext,
  ) => Promise<boolean>;
  onUpdate?: (taskId: string, values: TaskFormValues) => Promise<boolean>;
  onDelete?: (taskId: string) => Promise<boolean>;
  isSubmitting?: boolean;
  className?: string;
}
