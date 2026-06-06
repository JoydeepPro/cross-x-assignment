import { isSupabaseConfigured } from "@/constants/config";
import { createClient } from "@/lib/supabase/server";

import type { Session, User } from "@supabase/supabase-js";

export async function getServerSession(): Promise<Session | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    return null;
  }

  return data.session;
}

export async function getServerUser(): Promise<User | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user;
}
