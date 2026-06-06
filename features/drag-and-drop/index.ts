export { KanbanDndBoard } from "./components/kanban-dnd-board";
export { SortableKanbanColumn } from "./components/sortable-kanban-column";
export { SortableTaskItem } from "./components/sortable-task-item";

export { useKanbanDragAndDrop } from "./hooks/use-kanban-dnd";
export { useSortableTask } from "./hooks/use-sortable-task";

export {
  computeDragOverLayout,
  computeDropUpdates,
  applyLayoutToTasks,
  persistTaskPositions,
  createLayoutSnapshot,
} from "./services/drag-drop.service";

export {
  getColumnDroppableId,
  parseColumnDroppableId,
  findColumnForTask,
  reorderKanbanTasks,
  buildPositionUpdates,
  cloneTaskIdsByColumn,
} from "./utils/kanban-order";

export type { KanbanDragData, KanbanDropResult } from "./types/drag-drop.types";
