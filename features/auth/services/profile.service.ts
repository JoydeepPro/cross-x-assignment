import { createClient } from "@/lib/supabase/client";

export async function ensureUserProfile(): Promise<void> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    throw new Error("Not authenticated.");
  }

  const { error: rpcError } = await supabase.rpc("ensure_profile");

  if (!rpcError) {
    return;
  }

  // Fallback when migration has not been applied yet
  const { error: upsertError } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email,
      full_name:
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        null,
      avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
    },
    { onConflict: "id" },
  );

  if (upsertError) {
    throw new Error(upsertError.message);
  }
}
