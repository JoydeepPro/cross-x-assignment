import { mapBoardRow, type BoardRow } from "@/features/boards/services/board.mapper";
import { createClient } from "@/lib/supabase/client";

import type {
  Board,
  CreateBoardInput,
  UpdateBoardInput,
} from "@/features/boards/types/board.types";

export interface BoardRepository {
  fetchAll(): Promise<Board[]>;
  fetchById(boardId: string): Promise<Board | null>;
  create(input: CreateBoardInput): Promise<Board>;
  update(boardId: string, input: UpdateBoardInput): Promise<Board>;
  remove(boardId: string): Promise<void>;
}

export const boardRepository: BoardRepository = {
  async fetchAll() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("boards")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data as BoardRow[]).map(mapBoardRow);
  },

  async fetchById(boardId) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("boards")
      .select("*")
      .eq("id", boardId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data ? mapBoardRow(data as BoardRow) : null;
  },

  async create(input) {
    const response = await fetch("/api/boards", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: input.title,
        description: input.description ?? null,
      }),
    });

    const payload = (await response.json()) as Board & { message?: string };

    if (!response.ok) {
      throw new Error(payload.message ?? "Failed to create board.");
    }

    return payload;
  },

  async update(boardId, input) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("boards")
      .update({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
      })
      .eq("id", boardId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapBoardRow(data as BoardRow);
  },

  async remove(boardId) {
    const supabase = createClient();
    const { error } = await supabase.from("boards").delete().eq("id", boardId);

    if (error) {
      throw new Error(error.message);
    }
  },
};
