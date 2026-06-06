import { DEFAULT_BOARD_COLUMNS } from "@/features/boards/constants/default-columns";
import { columnRepository } from "@/features/columns/services/column.repository";

import type { Column } from "@/features/columns/types/column.types";

export async function seedDefaultColumnsClient(
  boardId: string,
): Promise<Column[]> {
  const existing = await columnRepository.fetchByBoardId(boardId);

  if (existing.length > 0) {
    return existing;
  }

  const created: Column[] = [];

  for (const column of DEFAULT_BOARD_COLUMNS) {
    const result = await columnRepository.create({
      boardId,
      title: column.title,
      position: column.position,
    });
    created.push(result);
  }

  return created;
}
