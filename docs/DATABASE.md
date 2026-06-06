# Kanban Board — Database Setup

Migration file: [`supabase/migrations/20250606000000_initial_kanban_schema.sql`](../supabase/migrations/20250606000000_initial_kanban_schema.sql)

## Error: `Could not find the table 'public.boards'`

This means the schema has **not been applied** to your Supabase project yet. Apply it using one of the options below.

---

## Option A — Supabase SQL Editor (recommended)

1. Open your project SQL Editor:  
   [https://supabase.com/dashboard/project/yzeaoztoyyujwhflpmut/sql/new](https://supabase.com/dashboard/project/yzeaoztoyyujwhflpmut/sql/new)

2. Copy the entire contents of:  
   `supabase/migrations/20250606000000_initial_kanban_schema.sql`

3. Paste into the editor and click **Run**

4. Refresh [http://localhost:3000/boards](http://localhost:3000/boards)

---

## Option B — Supabase CLI

```bash
# Set your database password (from Dashboard → Settings → Database)
$env:SUPABASE_DB_PASSWORD = "your-db-password"

npm run db:setup
```

Or manually:

```bash
npx supabase db push --db-url "postgresql://postgres:YOUR_PASSWORD@db.yzeaoztoyyujwhflpmut.supabase.co:5432/postgres"
```

---

## What gets created

| Table | Purpose |
|-------|---------|
| `profiles` | User profile (linked to `auth.users`) |
| `boards` | Kanban boards |
| `columns` | Board columns |
| `tasks` | Task cards |

Also includes RLS policies, triggers, indexes, and realtime publication.

---

## Board creation fails with RLS error

If you see `new row violates row-level security policy for table "boards"`, the `boards_insert_own` policy is missing from your database. Apply migrations or run this in the [SQL Editor](https://supabase.com/dashboard/project/yzeaoztoyyujwhflpmut/sql/new):

```sql
-- Paste contents of supabase/migrations/20250608000000_fix_profiles_and_board_rls.sql
```

The app also creates boards via `POST /api/boards` (server-side) so board creation works even before the migration is applied.

---

## Email / password authentication

Password hashing is handled by Supabase Auth (bcrypt in `auth.users`). Enable email sign-in in the dashboard before testing locally:

1. Open **Authentication → Providers → Email** and enable the Email provider.
2. Enable **Confirm email** (required for this app).
3. Enable **Secure email change** (recommended).
4. Under **Authentication → URL Configuration**, add redirect URLs:
   - `http://localhost:3000/auth/callback` (local dev)
   - `http://localhost:3000/reset-password` (password reset)
   - `https://your-production-domain/auth/callback` (production)
   - `https://your-production-domain/reset-password` (production)

Set `NEXT_PUBLIC_SITE_URL` to your app origin (e.g. `http://localhost:3000` locally).

Local Supabase CLI parity is configured in [`supabase/config.toml`](../supabase/config.toml) under `[auth.email]`.

### Sign-up fails with email rate limit

Supabase’s built-in email service allows only **~2 emails per hour** per project. Waiting a few minutes is often not enough — the limit can take up to **1 hour** to reset.

**Fastest fix for local development** (pick one):

1. **Disable confirmation emails** — Dashboard → **Authentication → Providers → Email** → turn off **Confirm email**. Sign-up will work immediately without sending mail.
2. **Add service role key** — copy `service_role` from **Project Settings → API** into `.env.local` as `SUPABASE_SERVICE_ROLE_KEY=...`. The app will create dev accounts server-side when the email limit is hit (no confirmation email sent).
3. **Custom SMTP** — Dashboard → **Authentication → SMTP Settings** (recommended for production).

---

## Generate TypeScript types (after migration)

```bash
npx supabase gen types typescript --project-id yzeaoztoyyujwhflpmut > lib/supabase/database.types.ts
```
