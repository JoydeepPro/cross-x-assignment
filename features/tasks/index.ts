// Components
export { TaskModal } from "./components/task-modal";
export { BoardTaskManager } from "./components/board-task-manager";
export { TaskList } from "./components/task-list";
export { TaskQuickAdd } from "./components/task-quick-add";

// Hooks
export { useTasks, useColumnTasks } from "./hooks/use-tasks";
export { useCreateTask } from "./hooks/use-create-task";
export { useUpdateTask } from "./hooks/use-update-task";
export { useDeleteTask } from "./hooks/use-delete-task";
export { useTaskCrud } from "./hooks/use-task-crud";

// Services
export { taskService, type TaskService } from "./services/task.service";
export { taskRepository, type TaskRepository } from "./services/task.repository";

// Schemas
export {
  taskFormSchema,
  mapFormToCreateInput,
  mapFormToUpdateInput,
  toDueDateIso,
  toDateInputValue,
  type TaskFormValues,
} from "./schemas/task.schema";

// Types
export type {
  TaskModalMode,
  TaskModalTask,
  TaskModalCreateContext,
  TaskModalProps,
} from "./types/task-modal.types";
export type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
} from "./types/task.types";
export { TaskError, type TaskErrorCode } from "./types/task.errors";

// Stores
export {
  useTaskStore,
  type TaskStore,
  type TaskStoreState,
  type TaskStoreActions,
} from "./stores";
export {
  useTasksForColumn,
  useTaskById,
  useTaskActions,
} from "./stores/task-store.selectors";
