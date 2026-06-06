import { createClient } from "@/lib/supabase/server";

import { mapColumnRow, type ColumnRow } from "@/features/columns/services/column.mapper";

import type { Column } from "@/features/columns/types/column.types";

export async function getServerColumns(boardId: string): Promise<Column[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("columns")
    .select("*")
    .eq("board_id", boardId)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as ColumnRow[]).map(mapColumnRow);
}
