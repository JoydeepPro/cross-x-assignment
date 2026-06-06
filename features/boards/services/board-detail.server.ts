import { getServerBoard } from "@/features/boards/services/board.server";
import { ensureDefaultColumns } from "@/features/columns/services/column-seed.server";
import { getServerTasks } from "@/features/tasks/services/task.server";

import type { Board } from "@/features/boards/types/board.types";
import type { Column } from "@/features/columns/types/column.types";
import type { Task } from "@/features/tasks/types/task.types";

export interface BoardDetailData {
  board: Board;
  columns: Column[];
  tasks: Task[];
}

export async function getServerBoardDetail(
  boardId: string,
): Promise<BoardDetailData | null> {
  const board = await getServerBoard(boardId);

  if (!board) {
    return null;
  }

  const columns = await ensureDefaultColumns(boardId);
  const tasks = await getServerTasks(boardId);

  return { board, columns, tasks };
}
