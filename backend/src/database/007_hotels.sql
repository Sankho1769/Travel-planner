-- Phase 8: hotel search cache, same shape/purpose as flights_cache.

create table if not exists hotels_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists idx_hotels_cache_key on hotels_cache (cache_key);
create index if not exists idx_hotels_cache_expires on hotels_cache (expires_at);

alter table hotels_cache enable row level security;
-- No public policies: only the backend's service-role key touches this table.
