"use client";

import { KanbanDndBoard } from "@/features/drag-and-drop";
import { useTaskCrud } from "@/features/tasks/hooks/use-task-crud";
import { TaskModal } from "@/features/tasks/components/task-modal";

import type { Column } from "@/features/columns/types/column.types";
import type { Task } from "@/features/tasks/types/task.types";

interface BoardTaskManagerProps {
  boardId: string;
  columns: Column[];
  initialTasks: Task[];
  className?: string;
}

export function BoardTaskManager({
  boardId,
  columns,
  initialTasks,
  className,
}: BoardTaskManagerProps) {
  const { columnPreviews, modal, actions, isSaving } = useTaskCrud({
    boardId,
    columns,
    initialTasks,
  });

  return (
    <div className={className}>
      <KanbanDndBoard
        columns={columnPreviews}
        onTaskSelect={actions.onTaskSelect}
        onAddTask={actions.onQuickAdd}
        onOpenCreateModal={actions.onOpenCreateModal}
        isDisabled={isSaving}
      />

      <TaskModal
        mode={modal.mode}
        task={modal.task}
        createContext={modal.createContext}
        open={modal.isOpen}
        onOpenChange={modal.onOpenChange}
        onCreate={actions.onCreate}
        onUpdate={actions.onUpdate}
        onDelete={actions.onDelete}
        isSubmitting={isSaving}
      />
    </div>
  );
}
