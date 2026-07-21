-- Phase 1: base schema. Run this in the Supabase SQL editor.
-- Additional tables (trips, trip_days, expenses, saved_places, weather_cache,
-- flights_cache, hotels_cache, chat_history) are added in the phases that
-- introduce those features, so each migration ships with the code that uses it.

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_email on users (email);

-- Row Level Security is enabled from the start; the backend uses the
-- service-role key (which bypasses RLS) so policies here protect against
-- any future direct client access via the anon/public key.
alter table users enable row level security;

create policy "Users can view their own record"
  on users for select
  using (auth.uid() = id);

-- keeps updated_at current on every row change
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_users_updated_at
  before update on users
  for each row execute function set_updated_at();
