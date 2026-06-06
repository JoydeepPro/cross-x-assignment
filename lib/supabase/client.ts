import { createBrowserClient } from "@supabase/ssr";

import { supabaseConfig } from "@/constants/config";

import type { Database } from "@/lib/supabase/database.types";

export function createClient() {
  return createBrowserClient<Database>(
    supabaseConfig.url,
    supabaseConfig.anonKey,
  );
}
