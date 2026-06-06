import { createClient } from "@/lib/supabase/client";

import {
  mapColumnRow,
  type ColumnRow,
} from "@/features/columns/services/column.mapper";

import type {
  Column,
  CreateColumnInput,
  ReorderColumnsInput,
  UpdateColumnInput,
} from "@/features/columns/types/column.types";

export interface ColumnRepository {
  fetchByBoardId(boardId: string): Promise<Column[]>;
  create(input: CreateColumnInput): Promise<Column>;
  update(columnId: string, input: UpdateColumnInput): Promise<Column>;
  remove(columnId: string): Promise<void>;
  reorder(input: ReorderColumnsInput): Promise<Column[]>;
}

export const columnRepository: ColumnRepository = {
  async fetchByBoardId(boardId) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("columns")
      .select("*")
      .eq("board_id", boardId)
      .order("position", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return (data as ColumnRow[]).map(mapColumnRow);
  },

  async create(input) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("columns")
      .insert({
        board_id: input.boardId,
        title: input.title,
        position: input.position,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapColumnRow(data as ColumnRow);
  },

  async update(columnId, input) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("columns")
      .update({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.position !== undefined ? { position: input.position } : {}),
      })
      .eq("id", columnId)
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return mapColumnRow(data as ColumnRow);
  },

  async remove(columnId) {
    const supabase = createClient();
    const { error } = await supabase.from("columns").delete().eq("id", columnId);

    if (error) {
      throw new Error(error.message);
    }
  },

  async reorder({ boardId, orderedColumnIds }) {
    const supabase = createClient();

    const updates = orderedColumnIds.map((id, position) =>
      supabase.from("columns").update({ position }).eq("id", id),
    );

    const results = await Promise.all(updates);
    const failed = results.find((result) => result.error);

    if (failed?.error) {
      throw new Error(failed.error.message);
    }

    return columnRepository.fetchByBoardId(boardId);
  },
};
