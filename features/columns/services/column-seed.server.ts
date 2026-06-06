import { DEFAULT_BOARD_COLUMNS } from "@/features/boards/constants/default-columns";
import { getServerColumns } from "@/features/columns/services/column.server";
import { createClient } from "@/lib/supabase/server";

import type { Column } from "@/features/columns/types/column.types";

export async function ensureDefaultColumns(boardId: string): Promise<Column[]> {
  const existing = await getServerColumns(boardId);

  if (existing.length > 0) {
    return existing;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("columns").insert(
    DEFAULT_BOARD_COLUMNS.map((column) => ({
      board_id: boardId,
      title: column.title,
      position: column.position,
    })),
  );

  if (error) {
    throw new Error(error.message);
  }

  return getServerColumns(boardId);
}
