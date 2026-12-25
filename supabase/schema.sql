-- OceanLens Supabase schema
-- Run this once in: Supabase Dashboard → SQL Editor → New query → Run.
--
-- Each signed-in user gets exactly one snapshot row with their favourites and
-- AI chat history. Row Level Security ensures only the owner can read or write
-- their own row when using the public anon key from the browser.

create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  favorites jsonb not null default '[]'::jsonb,
  chat_history jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.user_state is
  'OceanLens per-user cloud snapshot: favourite species ids and AI chat history.';

alter table public.user_state enable row level security;

drop policy if exists "user_state_owner" on public.user_state;
create policy "user_state_owner"
  on public.user_state
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.user_state to authenticated;
revoke all on table public.user_state from anon;

-- Optional verification queries (run manually if needed):
-- select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'user_state';
-- select * from public.user_state;
