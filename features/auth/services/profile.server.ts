import { createClient } from "@/lib/supabase/server";

export async function ensureServerUserProfile(): Promise<void> {
  const supabase = await createClient();

  const { error: rpcError } = await supabase.rpc("ensure_profile");

  if (!rpcError) {
    return;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return;
  }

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
