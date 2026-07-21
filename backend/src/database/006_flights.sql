-- Phase 7: flight search cache. Prices move fast, so this cache is short-
-- lived (15 min, enforced in code) — it's here to absorb repeat searches
-- (e.g. a user revisiting results) rather than to serve stale prices.

create table if not exists flights_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_flights_cache_key on flights_cache (cache_key);
create index if not exists idx_flights_cache_expires on flights_cache (expires_at);

alter table flights_cache enable row level security;
-- No public policies: only the backend's service-role key touches this table.
