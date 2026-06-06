-- =============================================================================
-- Kanban Board — Initial Schema
-- Tables: profiles, boards, columns, tasks
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Utility: auto-update updated_at
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email       TEXT        NOT NULL,
  full_name   TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT profiles_email_not_empty CHECK (char_length(trim(email)) > 0)
);

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ---------------------------------------------------------------------------
-- boards
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.boards (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT boards_title_not_empty CHECK (char_length(trim(title)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_boards_user_id ON public.boards (user_id);
CREATE INDEX IF NOT EXISTS idx_boards_user_id_updated_at ON public.boards (user_id, updated_at DESC);

DROP TRIGGER IF EXISTS boards_set_updated_at ON public.boards;
CREATE TRIGGER boards_set_updated_at
  BEFORE UPDATE ON public.boards
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Utility: board ownership check (used by RLS) — after boards table exists
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_board_owner(board_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.boards
    WHERE id = board_uuid
      AND user_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- columns
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.columns (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id    UUID        NOT NULL REFERENCES public.boards (id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  position    INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT columns_title_not_empty CHECK (char_length(trim(title)) > 0),
  CONSTRAINT columns_position_non_negative CHECK (position >= 0)
);

CREATE INDEX IF NOT EXISTS idx_columns_board_id ON public.columns (board_id);
CREATE INDEX IF NOT EXISTS idx_columns_board_id_position ON public.columns (board_id, position);

DROP TRIGGER IF EXISTS columns_set_updated_at ON public.columns;
CREATE TRIGGER columns_set_updated_at
  BEFORE UPDATE ON public.columns
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tasks (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id    UUID        NOT NULL REFERENCES public.boards (id) ON DELETE CASCADE,
  column_id   UUID        NOT NULL REFERENCES public.columns (id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  description TEXT,
  position    INTEGER     NOT NULL DEFAULT 0,
  due_date    TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT tasks_title_not_empty CHECK (char_length(trim(title)) > 0),
  CONSTRAINT tasks_position_non_negative CHECK (position >= 0)
);

CREATE OR REPLACE FUNCTION public.validate_task_column_board()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  column_board_id UUID;
BEGIN
  SELECT board_id INTO column_board_id
  FROM public.columns
  WHERE id = NEW.column_id;

  IF column_board_id IS NULL THEN
    RAISE EXCEPTION 'Column % does not exist', NEW.column_id;
  END IF;

  IF column_board_id <> NEW.board_id THEN
    RAISE EXCEPTION 'Column % does not belong to board %', NEW.column_id, NEW.board_id;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tasks_validate_column_board ON public.tasks;
CREATE TRIGGER tasks_validate_column_board
  BEFORE INSERT OR UPDATE OF board_id, column_id ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_task_column_board();

CREATE INDEX IF NOT EXISTS idx_tasks_board_id ON public.tasks (board_id);
CREATE INDEX IF NOT EXISTS idx_tasks_column_id ON public.tasks (column_id);
CREATE INDEX IF NOT EXISTS idx_tasks_column_id_position ON public.tasks (column_id, position);
CREATE INDEX IF NOT EXISTS idx_tasks_board_id_due_date ON public.tasks (board_id, due_date)
  WHERE due_date IS NOT NULL;

DROP TRIGGER IF EXISTS tasks_set_updated_at ON public.tasks;
CREATE TRIGGER tasks_set_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Backfill profiles for existing auth users (e.g. signed up before trigger)
-- ---------------------------------------------------------------------------
INSERT INTO public.profiles (id, email, full_name, avatar_url)
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  u.raw_user_meta_data ->> 'avatar_url'
FROM auth.users u
WHERE u.email IS NOT NULL
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boards   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.columns  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks    ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- boards
DROP POLICY IF EXISTS "boards_select_own" ON public.boards;
CREATE POLICY "boards_select_own"
  ON public.boards FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "boards_insert_own" ON public.boards;
CREATE POLICY "boards_insert_own"
  ON public.boards FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "boards_update_own" ON public.boards;
CREATE POLICY "boards_update_own"
  ON public.boards FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "boards_delete_own" ON public.boards;
CREATE POLICY "boards_delete_own"
  ON public.boards FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- columns
DROP POLICY IF EXISTS "columns_select_own" ON public.columns;
CREATE POLICY "columns_select_own"
  ON public.columns FOR SELECT TO authenticated
  USING (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "columns_insert_own" ON public.columns;
CREATE POLICY "columns_insert_own"
  ON public.columns FOR INSERT TO authenticated
  WITH CHECK (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "columns_update_own" ON public.columns;
CREATE POLICY "columns_update_own"
  ON public.columns FOR UPDATE TO authenticated
  USING (public.is_board_owner(board_id)) WITH CHECK (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "columns_delete_own" ON public.columns;
CREATE POLICY "columns_delete_own"
  ON public.columns FOR DELETE TO authenticated
  USING (public.is_board_owner(board_id));

-- tasks
DROP POLICY IF EXISTS "tasks_select_own" ON public.tasks;
CREATE POLICY "tasks_select_own"
  ON public.tasks FOR SELECT TO authenticated
  USING (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "tasks_insert_own" ON public.tasks;
CREATE POLICY "tasks_insert_own"
  ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "tasks_update_own" ON public.tasks;
CREATE POLICY "tasks_update_own"
  ON public.tasks FOR UPDATE TO authenticated
  USING (public.is_board_owner(board_id)) WITH CHECK (public.is_board_owner(board_id));

DROP POLICY IF EXISTS "tasks_delete_own" ON public.tasks;
CREATE POLICY "tasks_delete_own"
  ON public.tasks FOR DELETE TO authenticated
  USING (public.is_board_owner(board_id));

-- ---------------------------------------------------------------------------
-- Realtime (safe — skip if already added)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.boards;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.columns;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';
