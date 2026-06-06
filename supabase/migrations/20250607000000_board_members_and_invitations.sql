-- =============================================================================
-- Board members & invitations
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  CREATE TYPE public.board_member_role AS ENUM ('member');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.board_invitation_status AS ENUM (
    'pending',
    'accepted',
    'revoked',
    'expired'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- board_members
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.board_members (
  id         UUID                   PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id   UUID                   NOT NULL REFERENCES public.boards (id) ON DELETE CASCADE,
  user_id    UUID                   NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  role       public.board_member_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ            NOT NULL DEFAULT NOW(),

  CONSTRAINT board_members_unique_board_user UNIQUE (board_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_board_members_board_id ON public.board_members (board_id);
CREATE INDEX IF NOT EXISTS idx_board_members_user_id ON public.board_members (user_id);

-- ---------------------------------------------------------------------------
-- board_invitations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.board_invitations (
  id         UUID                            PRIMARY KEY DEFAULT gen_random_uuid(),
  board_id   UUID                            NOT NULL REFERENCES public.boards (id) ON DELETE CASCADE,
  email      TEXT                            NOT NULL,
  token      UUID                            NOT NULL DEFAULT gen_random_uuid(),
  invited_by UUID                            NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  status     public.board_invitation_status  NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMPTZ                     NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ                     NOT NULL DEFAULT NOW(),

  CONSTRAINT board_invitations_email_not_empty CHECK (char_length(trim(email)) > 0),
  CONSTRAINT board_invitations_token_unique UNIQUE (token)
);

CREATE INDEX IF NOT EXISTS idx_board_invitations_board_id ON public.board_invitations (board_id);
CREATE INDEX IF NOT EXISTS idx_board_invitations_token ON public.board_invitations (token);

CREATE UNIQUE INDEX IF NOT EXISTS idx_board_invitations_pending_email
  ON public.board_invitations (board_id, lower(trim(email)))
  WHERE status = 'pending';

-- ---------------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_board_member(board_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.is_board_owner(board_uuid)
    OR EXISTS (
      SELECT 1
      FROM public.board_members bm
      WHERE bm.board_id = board_uuid
        AND bm.user_id = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION public.can_view_profile(profile_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    profile_uuid = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.boards b
      WHERE b.user_id = auth.uid()
        AND (
          b.user_id = profile_uuid
          OR EXISTS (
            SELECT 1
            FROM public.board_members bm
            WHERE bm.board_id = b.id
              AND bm.user_id = profile_uuid
          )
        )
    )
    OR EXISTS (
      SELECT 1
      FROM public.board_members bm_self
      JOIN public.boards b ON b.id = bm_self.board_id
      WHERE bm_self.user_id = auth.uid()
        AND (
          b.user_id = profile_uuid
          OR EXISTS (
            SELECT 1
            FROM public.board_members bm_other
            WHERE bm_other.board_id = b.id
              AND bm_other.user_id = profile_uuid
          )
        )
    );
$$;

CREATE OR REPLACE FUNCTION public.normalize_email(p_email TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(trim(p_email));
$$;

-- ---------------------------------------------------------------------------
-- Profile lookup (invite flow)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lookup_profile_by_email(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_email TEXT := public.normalize_email(p_email);
  profile_record   public.profiles%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated.';
  END IF;

  IF normalized_email IS NULL OR normalized_email = '' THEN
    RETURN NULL;
  END IF;

  SELECT *
  INTO profile_record
  FROM public.profiles p
  WHERE public.normalize_email(p.email) = normalized_email
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'id', profile_record.id,
    'email', profile_record.email,
    'full_name', profile_record.full_name,
    'avatar_url', profile_record.avatar_url
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Invite / accept / manage members
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.invite_board_member(
  p_board_id UUID,
  p_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_email   TEXT := public.normalize_email(p_email);
  owner_id           UUID;
  owner_email        TEXT;
  profile_record     public.profiles%ROWTYPE;
  member_id          UUID;
  invitation_record  public.board_invitations%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated.';
  END IF;

  IF NOT public.is_board_owner(p_board_id) THEN
    RAISE EXCEPTION 'Only the board owner can invite members.';
  END IF;

  IF normalized_email IS NULL OR normalized_email = '' THEN
    RAISE EXCEPTION 'Email is required.';
  END IF;

  SELECT b.user_id, public.normalize_email(p.email)
  INTO owner_id, owner_email
  FROM public.boards b
  JOIN public.profiles p ON p.id = b.user_id
  WHERE b.id = p_board_id;

  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'Board not found.';
  END IF;

  IF normalized_email = owner_email THEN
    RAISE EXCEPTION 'The board owner is already on this board.';
  END IF;

  SELECT *
  INTO profile_record
  FROM public.profiles p
  WHERE public.normalize_email(p.email) = normalized_email
  LIMIT 1;

  IF FOUND THEN
    IF EXISTS (
      SELECT 1
      FROM public.board_members bm
      WHERE bm.board_id = p_board_id
        AND bm.user_id = profile_record.id
    ) THEN
      RAISE EXCEPTION 'This user is already a member of the board.';
    END IF;

    INSERT INTO public.board_members (board_id, user_id, role)
    VALUES (p_board_id, profile_record.id, 'member')
    RETURNING id INTO member_id;

    RETURN jsonb_build_object(
      'type', 'member',
      'member', jsonb_build_object(
        'id', member_id,
        'board_id', p_board_id,
        'user_id', profile_record.id,
        'role', 'member',
        'email', profile_record.email,
        'full_name', profile_record.full_name,
        'avatar_url', profile_record.avatar_url
      )
    );
  END IF;

  SELECT *
  INTO invitation_record
  FROM public.board_invitations bi
  WHERE bi.board_id = p_board_id
    AND public.normalize_email(bi.email) = normalized_email
    AND bi.status = 'pending'
    AND bi.expires_at > NOW()
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'type', 'invitation',
      'invitation', jsonb_build_object(
        'id', invitation_record.id,
        'board_id', invitation_record.board_id,
        'email', invitation_record.email,
        'token', invitation_record.token,
        'status', invitation_record.status,
        'expires_at', invitation_record.expires_at,
        'created_at', invitation_record.created_at
      )
    );
  END IF;

  INSERT INTO public.board_invitations (board_id, email, invited_by)
  VALUES (p_board_id, normalized_email, auth.uid())
  RETURNING * INTO invitation_record;

  RETURN jsonb_build_object(
    'type', 'invitation',
    'invitation', jsonb_build_object(
      'id', invitation_record.id,
      'board_id', invitation_record.board_id,
      'email', invitation_record.email,
      'token', invitation_record.token,
      'status', invitation_record.status,
      'expires_at', invitation_record.expires_at,
      'created_at', invitation_record.created_at
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_board_invitation(p_token UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invitation_record public.board_invitations%ROWTYPE;
  user_email        TEXT;
  member_id         UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated.';
  END IF;

  SELECT public.normalize_email(p.email)
  INTO user_email
  FROM public.profiles p
  WHERE p.id = auth.uid();

  IF user_email IS NULL OR user_email = '' THEN
    RAISE EXCEPTION 'Your account does not have an email address.';
  END IF;

  SELECT *
  INTO invitation_record
  FROM public.board_invitations bi
  WHERE bi.token = p_token
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitation not found.';
  END IF;

  IF invitation_record.status = 'revoked' THEN
    RAISE EXCEPTION 'This invitation has been revoked.';
  END IF;

  IF invitation_record.status = 'accepted' THEN
    IF public.is_board_member(invitation_record.board_id) THEN
      RETURN jsonb_build_object('board_id', invitation_record.board_id);
    END IF;

    RAISE EXCEPTION 'This invitation has already been used.';
  END IF;

  IF invitation_record.status = 'expired'
    OR invitation_record.expires_at <= NOW() THEN
    UPDATE public.board_invitations
    SET status = 'expired'
    WHERE id = invitation_record.id;

    RAISE EXCEPTION 'This invitation has expired.';
  END IF;

  IF public.normalize_email(invitation_record.email) <> user_email THEN
    RAISE EXCEPTION 'This invitation was sent to a different email address.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.board_members bm
    WHERE bm.board_id = invitation_record.board_id
      AND bm.user_id = auth.uid()
  ) THEN
    UPDATE public.board_invitations
    SET status = 'accepted'
    WHERE id = invitation_record.id;

    RETURN jsonb_build_object('board_id', invitation_record.board_id);
  END IF;

  INSERT INTO public.board_members (board_id, user_id, role)
  VALUES (invitation_record.board_id, auth.uid(), 'member')
  RETURNING id INTO member_id;

  UPDATE public.board_invitations
  SET status = 'accepted'
  WHERE id = invitation_record.id;

  RETURN jsonb_build_object(
    'board_id', invitation_record.board_id,
    'member_id', member_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_board_invitation(p_invitation_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invitation_board_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated.';
  END IF;

  SELECT board_id
  INTO invitation_board_id
  FROM public.board_invitations
  WHERE id = p_invitation_id
    AND status = 'pending';

  IF invitation_board_id IS NULL THEN
    RAISE EXCEPTION 'Pending invitation not found.';
  END IF;

  IF NOT public.is_board_owner(invitation_board_id) THEN
    RAISE EXCEPTION 'Only the board owner can revoke invitations.';
  END IF;

  UPDATE public.board_invitations
  SET status = 'revoked'
  WHERE id = p_invitation_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.remove_board_member(
  p_board_id UUID,
  p_user_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  owner_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated.';
  END IF;

  IF NOT public.is_board_owner(p_board_id) THEN
    RAISE EXCEPTION 'Only the board owner can remove members.';
  END IF;

  SELECT user_id
  INTO owner_id
  FROM public.boards
  WHERE id = p_board_id;

  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'Board not found.';
  END IF;

  IF p_user_id = owner_id THEN
    RAISE EXCEPTION 'The board owner cannot be removed.';
  END IF;

  DELETE FROM public.board_members
  WHERE board_id = p_board_id
    AND user_id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Member not found on this board.';
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security updates
-- ---------------------------------------------------------------------------
ALTER TABLE public.board_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.board_invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_accessible" ON public.profiles;
CREATE POLICY "profiles_select_accessible"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.can_view_profile(id));

DROP POLICY IF EXISTS "boards_select_own" ON public.boards;
DROP POLICY IF EXISTS "boards_select_accessible" ON public.boards;
CREATE POLICY "boards_select_accessible"
  ON public.boards FOR SELECT TO authenticated
  USING (public.is_board_member(id));

DROP POLICY IF EXISTS "columns_select_own" ON public.columns;
DROP POLICY IF EXISTS "columns_select_accessible" ON public.columns;
CREATE POLICY "columns_select_accessible"
  ON public.columns FOR SELECT TO authenticated
  USING (public.is_board_member(board_id));

DROP POLICY IF EXISTS "columns_insert_own" ON public.columns;
DROP POLICY IF EXISTS "columns_insert_accessible" ON public.columns;
CREATE POLICY "columns_insert_accessible"
  ON public.columns FOR INSERT TO authenticated
  WITH CHECK (public.is_board_member(board_id));

DROP POLICY IF EXISTS "columns_update_own" ON public.columns;
DROP POLICY IF EXISTS "columns_update_accessible" ON public.columns;
CREATE POLICY "columns_update_accessible"
  ON public.columns FOR UPDATE TO authenticated
  USING (public.is_board_member(board_id))
  WITH CHECK (public.is_board_member(board_id));

DROP POLICY IF EXISTS "columns_delete_own" ON public.columns;
DROP POLICY IF EXISTS "columns_delete_accessible" ON public.columns;
CREATE POLICY "columns_delete_accessible"
  ON public.columns FOR DELETE TO authenticated
  USING (public.is_board_member(board_id));

DROP POLICY IF EXISTS "tasks_select_own" ON public.tasks;
DROP POLICY IF EXISTS "tasks_select_accessible" ON public.tasks;
CREATE POLICY "tasks_select_accessible"
  ON public.tasks FOR SELECT TO authenticated
  USING (public.is_board_member(board_id));

DROP POLICY IF EXISTS "tasks_insert_own" ON public.tasks;
DROP POLICY IF EXISTS "tasks_insert_accessible" ON public.tasks;
CREATE POLICY "tasks_insert_accessible"
  ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (public.is_board_member(board_id));

DROP POLICY IF EXISTS "tasks_update_own" ON public.tasks;
DROP POLICY IF EXISTS "tasks_update_accessible" ON public.tasks;
CREATE POLICY "tasks_update_accessible"
  ON public.tasks FOR UPDATE TO authenticated
  USING (public.is_board_member(board_id))
  WITH CHECK (public.is_board_member(board_id));

DROP POLICY IF EXISTS "tasks_delete_own" ON public.tasks;
DROP POLICY IF EXISTS "tasks_delete_accessible" ON public.tasks;
CREATE POLICY "tasks_delete_accessible"
  ON public.tasks FOR DELETE TO authenticated
  USING (public.is_board_member(board_id));

DROP POLICY IF EXISTS "board_members_select" ON public.board_members;
CREATE POLICY "board_members_select"
  ON public.board_members FOR SELECT TO authenticated
  USING (public.is_board_member(board_id));

DROP POLICY IF EXISTS "board_invitations_select" ON public.board_invitations;
CREATE POLICY "board_invitations_select"
  ON public.board_invitations FOR SELECT TO authenticated
  USING (public.is_board_owner(board_id));

NOTIFY pgrst, 'reload schema';
