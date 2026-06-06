import { createClient } from "@/lib/supabase/server";

import { mapTaskRow, type TaskRow } from "@/features/tasks/services/task.mapper";

import type { Task } from "@/features/tasks/types/task.types";

export async function getServerTasks(boardId: string): Promise<Task[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("board_id", boardId)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as TaskRow[]).map(mapTaskRow);
}
