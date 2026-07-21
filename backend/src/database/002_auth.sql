-- Phase 2: authentication tables.
-- Refresh tokens are stored hashed (never plaintext) so a DB leak alone
-- doesn't let an attacker mint sessions. This also lets us revoke a
-- single session (logout) or all sessions for a user (e.g. after a
-- password reset) without needing to invalidate JWTs in-flight.

create table if not exists refresh_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_refresh_tokens_user_id on refresh_tokens (user_id);
create index if not exists idx_refresh_tokens_token_hash on refresh_tokens (token_hash);

alter table refresh_tokens enable row level security;
-- No public policies: only the backend's service-role key touches this table.

create table if not exists password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_password_reset_tokens_user_id on password_reset_tokens (user_id);

alter table password_reset_tokens enable row level security;
