import type { ColumnPreview, TaskPreview } from "@/components/types/design-system.types";
import type { Column } from "@/features/columns/types/column.types";
import type { Task } from "@/features/tasks/types/task.types";

export function mapTaskToPreview(task: Task): TaskPreview {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    dueDate: task.dueDate,
    position: task.position,
  };
}

export function mapColumnToPreview(
  column: Column,
  tasks: Task[],
): ColumnPreview {
  const columnTasks = tasks
    .filter((task) => task.columnId === column.id)
    .sort((a, b) => a.position - b.position)
    .map(mapTaskToPreview);

  return {
    id: column.id,
    title: column.title,
    position: column.position,
    tasks: columnTasks,
  };
}

export function mapColumnsToPreviews(
  columns: Column[],
  tasks: Task[],
): ColumnPreview[] {
  return [...columns]
    .sort((a, b) => a.position - b.position)
    .map((column) => mapColumnToPreview(column, tasks));
}
