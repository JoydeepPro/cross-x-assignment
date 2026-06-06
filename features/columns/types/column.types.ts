export interface Column {
  id: string;
  boardId: string;
  title: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateColumnInput {
  boardId: string;
  title: string;
  position: number;
}

export interface UpdateColumnInput {
  title?: string;
  position?: number;
}

export interface ReorderColumnsInput {
  boardId: string;
  orderedColumnIds: string[];
}
