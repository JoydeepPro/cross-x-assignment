export const COLUMN_DROPPABLE_PREFIX = "column:" as const;

export interface KanbanDragData {
  type: "task";
  columnId: string;
}

export interface KanbanDropResult {
  taskIdsByColumn: Record<string, string[]>;
  hasChanged: boolean;
}
