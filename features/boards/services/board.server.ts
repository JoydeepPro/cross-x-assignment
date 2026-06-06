import { createClient } from "@/lib/supabase/server";

import { mapBoardRow, type BoardRow } from "@/features/boards/services/board.mapper";

import type { Board } from "@/features/boards/types/board.types";

export async function getServerBoards(): Promise<Board[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("boards")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as BoardRow[]).map(mapBoardRow);
}

export async function getServerBoard(boardId: string): Promise<Board | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("boards")
    .select("*")
    .eq("id", boardId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapBoardRow(data as BoardRow) : null;
}
