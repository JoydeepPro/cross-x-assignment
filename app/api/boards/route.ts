import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { ensureServerUserProfile } from "@/features/auth/services/profile.server";
import { mapBoardRow, type BoardRow } from "@/features/boards/services/board.mapper";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const createBoardSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().max(2000).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const parsed = createBoardSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Invalid board data." },
      { status: 400 },
    );
  }

  try {
    await ensureServerUserProfile();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Profile setup failed.";
    return NextResponse.json({ message }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("boards")
    .insert({
      user_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 400 });
  }

  return NextResponse.json(mapBoardRow(data as BoardRow));
}
